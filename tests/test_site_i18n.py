"""Browser tests of the Hindi and Marathi website (opt-in, like test_site_smoke.py).

    .venv\\Scripts\\python.exe -m pytest -m e2e --run-e2e
"""

from __future__ import annotations

import json
import re

import pytest

from backend.config import REPO_ROOT
from test_site_smoke import browser, page, sign_in_officer, site_url  # noqa: F401  (shared fixtures)

pytestmark = pytest.mark.e2e

LOCALES = REPO_ROOT / "web" / "public" / "locales"
DICTS = {lang: json.loads((LOCALES / f"{lang}.json").read_text(encoding="utf-8")) for lang in ("en", "hi", "mr")}
HEADINGS = {
    "/": "home.title",
    "/citizen": "citizen.title",
    "/citizen/upload": "upload.title",
    "/citizen/apply": "apply.title",
    "/citizen/track": "track.title",
    "/how-it-works": "how.title",
    "/help": "help.title",
    "/accessibility": "a11y.title",
    "/privacy": "privacy.title",
    "/terms": "terms.title",
    "/contact": "contact.title",
    "/sitemap": "sitemap.title",
}


def expect():
    from playwright.sync_api import expect as playwright_expect

    return playwright_expect


def in_language(page, lang: str):
    """Open pages in this language (as if chosen earlier with the selector)."""
    page.add_init_script(f"window.localStorage.setItem('verifyonce.lang', '{lang}')")
    return page


@pytest.mark.parametrize("lang", ["hi", "mr"])
def test_language_selector_switches_the_page_and_is_remembered(site_url, page, lang):  # noqa: F811
    check = expect()
    d = DICTS[lang]
    page.goto(site_url + "/")
    check(page.locator("html")).to_have_attribute("lang", "en")
    page.get_by_label("Language").select_option(lang)
    check(page.locator("html")).to_have_attribute("lang", lang)
    check(page.get_by_role("heading", level=1)).to_have_text(d["home.title"])
    check(page.get_by_role("note", name=d["chrome.noticeLabel"])).to_have_text(d["chrome.notice"])
    check(page.get_by_role("banner")).to_contain_text(d["chrome.department"])
    check(page.get_by_role("banner")).to_contain_text(d["chrome.demoEnvironment"])
    note = page.locator("[data-translation-note]")
    check(note).to_contain_text(d["i18n.note"])
    check(note.locator('[lang="en"]')).to_have_text(DICTS["en"]["i18n.note"])
    check(page.get_by_role("contentinfo")).to_contain_text(d["footer.policies"])
    page.reload()
    check(page.locator("html")).to_have_attribute("lang", lang)
    check(page.get_by_role("heading", level=1)).to_have_text(d["home.title"])
    page.get_by_label(d["chrome.language"]).select_option("en")
    check(page.locator("html")).to_have_attribute("lang", "en")
    check(page.get_by_role("heading", level=1)).to_have_text(DICTS["en"]["home.title"])


@pytest.mark.parametrize("lang", ["hi", "mr"])
def test_key_pages_show_translated_headings_and_the_note(site_url, page, lang):  # noqa: F811
    check = expect()
    d = DICTS[lang]
    in_language(page, lang)
    for path, key in HEADINGS.items():
        page.goto(site_url + path)
        check(page.get_by_role("heading", level=1)).to_have_text(d[key])
        check(page.locator("[data-translation-note]")).to_have_count(1)
        if path != "/":
            check(page.get_by_role("navigation", name=d["ui.breadcrumb"])).to_contain_text(d["ui.home"])
    assert page.errors == []  # type: ignore[attr-defined]


@pytest.mark.parametrize("lang", ["hi", "mr"])
@pytest.mark.parametrize("width", [375, 320])
def test_no_translated_page_scrolls_sideways_on_a_phone(site_url, browser, lang, width):  # noqa: F811
    context = browser.new_context(viewport={"width": width, "height": 800}, is_mobile=True)
    page = in_language(context.new_page(), lang)
    too_wide = []
    for path in [*HEADINGS, "/citizen/apply?profile=seed-below-marks", "/citizen/upload?profile=seed-low-confidence", "/console"]:
        page.goto(site_url + path)
        page.get_by_text(DICTS[lang]["status.ok"]).wait_for()
        width_now = page.evaluate("document.documentElement.scrollWidth")
        if width_now > width:
            too_wide.append((path, width_now))
    context.close()
    assert too_wide == []


def test_a_missing_translation_falls_back_to_english(site_url, page):  # noqa: F811
    check = expect()
    partial = {k: v for k, v in DICTS["hi"].items() if k not in {"home.title", "nav.help"}}

    def serve_partial(route):
        route.fulfill(status=200, content_type="application/json; charset=utf-8", body=json.dumps(partial, ensure_ascii=False))

    page.route("**/locales/hi.json", serve_partial)
    in_language(page, "hi")
    page.goto(site_url + "/")
    check(page.locator("html")).to_have_attribute("lang", "hi")
    check(page.get_by_role("heading", level=1)).to_have_text(DICTS["en"]["home.title"])  # missing: English
    nav = page.get_by_role("navigation", name=DICTS["hi"]["nav.label"])
    check(nav.get_by_role("link", name=DICTS["en"]["nav.help"], exact=True)).to_be_visible()  # missing: English
    check(nav.get_by_role("link", name=DICTS["hi"]["nav.citizen"])).to_be_visible()  # present: Hindi


def test_a_backend_sentence_without_a_template_stays_english(site_url, page):  # noqa: F811
    check = expect()
    unknown = "A sentence the message catalogue does not know."

    def change_reason(route):
        if route.request.method != "POST":  # only the new decision, not the list of applications
            route.continue_()
            return
        response = route.fetch()
        body = response.json()
        body["reason"] = unknown
        route.fulfill(response=response, body=json.dumps(body))

    page.route("**/api/profiles/seed-approve/applications", change_reason)
    in_language(page, "hi")
    page.goto(site_url + "/citizen/apply?profile=seed-approve")
    scheme = DICTS["hi"]["scheme.merit_book_grant.name"]
    page.get_by_role("button", name=re.compile(re.escape(scheme))).first.click()
    reason = page.get_by_text(unknown)
    check(reason).to_be_visible()
    check(reason).to_have_attribute("lang", "en")


def test_verdict_reasons_are_translated_with_the_same_values(site_url, page):  # noqa: F811
    check = expect()
    hi = DICTS["hi"]
    in_language(page, "hi")
    page.goto(site_url + "/citizen/apply?profile=seed-below-marks")
    scholarship = hi["scheme.state_student_scholarship.name"]
    page.get_by_role("button", name=hi["apply.applyFor"].replace("{scheme}", scholarship)).click()
    reason = page.get_by_role("status").filter(has_text=hi["verdict.reject"]).first
    check(reason).to_contain_text(f"{scholarship} के लिए पात्र नहीं")
    check(reason).to_contain_text("52%")
    check(reason).to_contain_text("₹2,10,000")
    check(page.get_by_text("पिछली अर्हक परीक्षा में कम से कम 60% अंक होने चाहिए।")).to_be_visible()
    offer = page.get_by_role("region", name=hi["possible.title"])
    waiver = hi["scheme.income_based_fee_waiver.name"]
    offer.get_by_role("button", name=hi["possible.apply"].replace("{scheme}", waiver)).click()
    check(page.get_by_role("heading", name=hi["apply.result"].replace("{scheme}", waiver))).to_be_visible()
    check(page.get_by_text(f"{waiver} के लिए स्वीकृत")).to_be_visible()

    mr = DICTS["mr"]
    in_language(page, "mr")
    page.goto(site_url + "/citizen/apply?profile=seed-reject-income")
    scholarship_mr = mr["scheme.state_student_scholarship.name"]
    page.get_by_role("button", name=mr["apply.applyFor"].replace("{scheme}", scholarship_mr)).click()
    check(page.get_by_text(f"{scholarship_mr} या योजनेसाठी पात्र नाही")).to_be_visible()
    check(page.get_by_text("मर्यादा ₹3,00,000 पेक्षा जास्त").first).to_be_visible()
    assert page.errors == []  # type: ignore[attr-defined]


def test_dates_use_the_translated_month_names(site_url, page):  # noqa: F811
    check = expect()
    in_language(page, "hi")
    page.goto(site_url + "/citizen/track?profile=seed-name-mismatch")
    check(page.get_by_role("heading", level=1)).to_have_text(DICTS["hi"]["track.title"])
    months = "|".join(re.escape(DICTS["hi"][f"date.month.{n}"]) for n in range(1, 13))
    hindi_time = re.compile(rf"\d{{1,2}} ({months}) \d{{4}}, (पूर्वाह्न|अपराह्न) \d{{1,2}}:\d{{2}} IST")
    check(page.get_by_role("main")).to_contain_text(hindi_time)


@pytest.mark.parametrize("lang", ["hi", "mr"])
def test_the_officer_console_stays_in_english(site_url, page, lang):  # noqa: F811
    check = expect()
    d = DICTS[lang]
    in_language(page, lang)
    sign_in_officer(page, site_url)
    check(page.locator("[data-officer-english-note]")).to_have_text(d["i18n.officerEnglish"])
    check(page.get_by_role("heading", level=1)).to_have_text("Officer console")
    check(page.get_by_role("heading", name="Review queue")).to_be_visible()
    check(page.get_by_role("main").locator('[lang="en"]').first).to_be_visible()
    check(page.get_by_role("navigation", name=d["nav.label"])).to_contain_text(d["nav.officer"])  # the frame is translated
    page.get_by_role("link", name=re.compile(r"^Open case 1,")).click()
    check(page.get_by_role("heading", name="Case summary")).to_be_visible()
    check(page.get_by_role("region", name="Audit history")).to_contain_text("Application submitted")
