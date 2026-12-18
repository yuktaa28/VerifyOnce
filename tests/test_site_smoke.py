"""Browser smoke test of the portal: structure, accessibility controls, phone widths, and the
reject-then-fee-waiver and officer flows.

Opt-in and free: Playwright for Python driving the Edge (or Chrome) already installed on
Windows, so no browser download and no paid service.

    .venv\\Scripts\\python.exe -m pip install -r requirements-e2e.txt
    cd web; npm run build; cd ..
    .venv\\Scripts\\python.exe -m pytest -m e2e --run-e2e

The app runs in-process on a free port with a fresh demo database and no API key, so no
model is ever called.
"""

from __future__ import annotations

import socket
import threading
import time
from collections.abc import Iterator

import pytest

from backend.app import create_app
from backend.config import REPO_ROOT, Settings
from backend.demo import reset_demo

pytestmark = pytest.mark.e2e

DIST = REPO_ROOT / "web" / "dist"
DEMO_NOTICE = "Synthetic data - demo only. Never upload real documents."
OFFICER_PIN = "e2e-officer-pin"  # a test value for this test server only
DEPARTMENT = "Department of Citizen Services (Demo)"
PORTAL = "VerifyOnce Citizen Service Portal"
HOME = "/"
PAGES = {
    HOME: f"Welcome to the {PORTAL}",
    "/citizen": "Citizen services",
    "/citizen/upload": "Upload documents",
    "/citizen/apply": "Apply for schemes",
    "/citizen/track": "Track your applications",
    "/console": "Officer console",
    "/console/case/1": "Case #1",
    "/how-it-works": "How it works",
    "/help": "Help and FAQs",
    "/accessibility": "Accessibility statement",
    "/privacy": "Privacy and responsible use",
    "/terms": "Terms of use",
    "/contact": "Contact",
    "/sitemap": "Sitemap",
}


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def site_url(tmp_path_factory) -> Iterator[str]:
    uvicorn = pytest.importorskip("uvicorn")
    if not (DIST / "index.html").is_file():
        pytest.skip("web/dist is not built: cd web; npm install; npm run build")
    tmp = tmp_path_factory.mktemp("site")
    settings = Settings(database_url=f"sqlite:///{(tmp / 'site.db').as_posix()}", cache_dir=tmp / "cache",
                        web_dist_dir=DIST, uploads_dir=tmp / "uploads", demo_pin=OFFICER_PIN)
    app = create_app(settings)
    reset_demo(app.state.engine, app.state.schemes, with_applications=True,
               confidence_cutoff=settings.confidence_cutoff)
    port = _free_port()
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    deadline = time.monotonic() + 15
    while not server.started:
        if time.monotonic() > deadline:
            pytest.fail("the app did not start")
        time.sleep(0.05)
    yield f"http://127.0.0.1:{port}"
    server.should_exit = True
    thread.join(timeout=10)


@pytest.fixture(scope="module")
def browser():
    sync_api = pytest.importorskip("playwright.sync_api", reason="pip install -r requirements-e2e.txt")
    with sync_api.sync_playwright() as p:
        launched = None
        for channel in ("msedge", "chrome"):
            try:
                launched = p.chromium.launch(channel=channel, headless=True)
                break
            except Exception:  # noqa: BLE001 - try the next installed browser
                continue
        if launched is None:
            pytest.skip("neither Microsoft Edge nor Google Chrome could be started")
        yield launched
        launched.close()


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()
    page.errors = []  # type: ignore[attr-defined]
    page.on("pageerror", lambda exc: page.errors.append(str(exc)))  # type: ignore[attr-defined]
    page.on("console", lambda msg: msg.type == "error" and page.errors.append(msg.text))  # type: ignore[attr-defined]
    yield page
    context.close()


def expect():
    from playwright.sync_api import expect as playwright_expect

    return playwright_expect


def sign_in_officer(page, site_url: str, name: str = "Test Officer") -> None:
    """Officer pages need a signed-in officer: sign in through the form, as an officer would."""
    page.goto(site_url + "/console")
    page.get_by_label("Officer name").fill(name)
    page.get_by_label("Officer PIN").fill(OFFICER_PIN)
    page.get_by_role("button", name="Sign in").click()
    page.get_by_role("heading", name="Review queue").wait_for()


def root_font_px(page) -> float:
    return float(page.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)"))


# --- Structure on every page ------------------------------------------------------------


@pytest.mark.parametrize("path", list(PAGES))
def test_every_page_has_the_portal_structure(site_url, page, path):
    check = expect()
    if path.startswith("/console"):
        sign_in_officer(page, site_url)
    page.goto(site_url + path)
    headings = page.locator("h1")
    check(headings).to_have_count(1)
    check(headings).to_have_text(PAGES[path])

    check(page.get_by_role("note", name="Demo notice")).to_have_text(DEMO_NOTICE)
    banner = page.get_by_role("banner")
    check(banner).to_contain_text(DEPARTMENT)
    check(banner).to_contain_text(PORTAL)
    check(banner).to_contain_text("Demo environment")
    check(banner.get_by_role("img", name="Seal of the Department of Citizen Services (Demo)")).to_be_visible()
    check(page.get_by_role("navigation", name="Main")).to_be_visible()
    check(page.get_by_role("main")).to_have_count(1)

    footer = page.get_by_role("contentinfo")
    check(footer).to_contain_text("Last updated:")
    check(footer).to_contain_text(f"Content owned by {DEPARTMENT} - fictional, for demonstration only")
    for link in ("Accessibility statement", "Privacy and responsible use", "Terms of use", "Contact (fictional)", "Sitemap"):
        check(footer.get_by_role("link", name=link, exact=True)).to_be_visible()
    check(footer.get_by_text("API up, database ok")).to_be_visible()

    breadcrumb = page.get_by_role("navigation", name="Breadcrumb")
    if path == HOME:
        check(breadcrumb).to_have_count(0)
    else:
        check(breadcrumb).to_be_visible()
        check(breadcrumb.get_by_role("link", name="Home")).to_be_visible()
        check(breadcrumb.locator('[aria-current="page"]')).to_have_count(1)
    assert page.errors == []  # type: ignore[attr-defined]


def test_active_navigation_item_is_marked(site_url, page):
    check = expect()
    page.goto(site_url + "/citizen/apply")
    nav = page.get_by_role("navigation", name="Main")
    check(nav.get_by_role("link", name="Citizen services")).to_have_attribute("aria-current", "page")
    check(nav.get_by_role("link", name="Home")).not_to_have_attribute("aria-current", "page")
    crumbs = page.get_by_role("navigation", name="Breadcrumb").get_by_role("listitem")
    check(crumbs).to_have_count(3)
    check(crumbs.nth(0)).to_have_text("Home")
    check(crumbs.nth(1)).to_have_text("Citizen services")
    check(crumbs.nth(2)).to_have_text("Apply for schemes")


@pytest.mark.parametrize("width", [375, 320])
def test_no_page_scrolls_sideways_on_a_phone(site_url, browser, width):
    context = browser.new_context(viewport={"width": width, "height": 800}, is_mobile=True)
    page = context.new_page()
    sign_in_officer(page, site_url)
    too_wide = []
    for path in [*PAGES, "/citizen/apply?profile=seed-below-marks", "/console/case/2"]:
        page.goto(site_url + path)
        page.get_by_text("API up, database ok").wait_for()
        scroll_width = page.evaluate("document.documentElement.scrollWidth")
        if scroll_width > width:
            too_wide.append((path, scroll_width))
    context.close()
    assert too_wide == []


# --- Accessibility controls -------------------------------------------------------------


def test_text_size_controls_change_the_text_and_are_remembered(site_url, page):
    check = expect()
    page.goto(site_url + "/help")
    assert root_font_px(page) == 16
    bigger = page.get_by_role("button", name="Increase text size")
    bigger.click()
    assert root_font_px(page) == 18
    bigger.click()
    assert root_font_px(page) == 20
    check(bigger).to_be_disabled()  # largest size reached
    heading_px = page.evaluate("parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)")
    page.reload()
    assert root_font_px(page) == 20  # remembered
    page.get_by_role("button", name="Decrease text size").click()
    assert root_font_px(page) == 18
    assert page.evaluate("parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)") < heading_px
    page.get_by_role("button", name="Reset text size").click()
    assert root_font_px(page) == 16
    page.get_by_role("button", name="Decrease text size").click()
    assert root_font_px(page) == 14


def test_high_contrast_toggle_swaps_the_palette_and_is_remembered(site_url, page):
    check = expect()
    page.goto(site_url + "/")
    toggle = page.get_by_role("button", name="High contrast")
    check(toggle).to_have_attribute("aria-pressed", "false")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(255, 255, 255)"
    toggle.click()
    check(toggle).to_have_attribute("aria-pressed", "true")
    check(page.locator("html")).to_have_attribute("data-contrast", "high")
    assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(0, 0, 0)"
    assert page.evaluate("getComputedStyle(document.body).color") == "rgb(255, 255, 255)"
    page.reload()
    check(page.locator("html")).to_have_attribute("data-contrast", "high")
    page.get_by_role("button", name="High contrast").click()
    assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(255, 255, 255)"


def test_skip_link_is_first_and_moves_focus_to_the_main_content(site_url, page):
    page.goto(site_url + "/citizen")
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.textContent.trim()") == "Skip to main content"
    page.keyboard.press("Enter")
    assert page.evaluate("document.activeElement.id") == "main"
    # The next Tab lands inside the main content, past the header and navigation.
    page.keyboard.press("Tab")
    assert page.evaluate("document.getElementById('main').contains(document.activeElement)")


def test_language_selector_offers_english_hindi_and_marathi(site_url, page):
    page.goto(site_url + "/")
    select = page.get_by_label("Language")
    assert select.input_value() == "en"
    options = select.evaluate("s => [...s.options].map(o => [o.value, o.text, o.disabled, o.lang])")
    assert options == [["en", "English", False, "en"], ["hi", "हिन्दी", False, "hi"], ["mr", "मराठी", False, "mr"]]


def test_form_controls_have_labels(site_url, page):
    page.goto(site_url + "/citizen/upload?profile=seed-approve")
    page.get_by_role("heading", name="Upload a document").wait_for()
    unlabelled = page.evaluate("""
        [...document.querySelectorAll('input:not([type=hidden]), select, textarea')]
          .filter(el => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby'))
          .map(el => el.outerHTML.slice(0, 80))
    """)
    assert unlabelled == []


# --- Names, dates and the home page -------------------------------------------------------

# Everything a person can see or hear on a page, except the case summary's Profile ID row:
# leaf text, dropdown options, and aria-label / title / alt attributes.
SHOWN_TEXT = """() => {
  const leaves = [...document.querySelectorAll('body *')]
    .filter(e => !e.closest('[data-profile-id-row]') && e.children.length === 0)
    .map(e => e.textContent);
  const options = [...document.querySelectorAll('option')].map(o => o.text);
  const attrs = [...document.querySelectorAll('[aria-label],[title],img[alt]')]
    .map(e => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt')].join(' '));
  return [...leaves, ...options, ...attrs].join(' | ');
}"""
IST_TIME = r"\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}, \d{1,2}:\d{2} (am|pm) IST\b"


def test_no_page_shows_a_raw_seed_profile_id(site_url, page):
    import re

    # Give the seed-below-marks profile an application, so Track and its history have rows.
    page.goto(site_url + "/citizen/apply?profile=seed-below-marks")
    page.get_by_role("button", name="Apply for Merit Book Grant").click()
    page.get_by_role("heading", name="Result: Merit Book Grant").wait_for()

    sign_in_officer(page, site_url)
    found = {}
    for path in [*PAGES, "/citizen?profile=seed-low-confidence", "/citizen/upload?profile=seed-low-confidence",
                 "/citizen/apply?profile=seed-below-marks", "/citizen/track?profile=seed-below-marks",
                 "/console/case/2", "/console/case/3"]:
        page.goto(site_url + path)
        page.get_by_text("API up, database ok").wait_for()
        page.wait_for_load_state("networkidle")
        page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
        page.wait_for_load_state("networkidle")
        ids = set(re.findall(r"seed-[a-z]+(?:-[a-z]+)*", page.evaluate(SHOWN_TEXT)))
        if ids:
            found[path] = sorted(ids)
    assert found == {}


def test_profiles_are_shown_by_name_with_the_id_only_in_the_profile_id_row(site_url, page):
    check = expect()
    page.goto(site_url + "/citizen/apply")
    picker = page.get_by_role("combobox", name="Profile")
    check(picker.locator("option", has_text="Arjun Mehta (demo applicant)")).to_have_count(1)  # names load after the list
    check(page.get_by_text("Try Arjun Mehta to see a rejection")).to_be_visible()
    page.get_by_role("combobox", name="Profile").select_option("seed-below-marks")
    check(page.get_by_text("Scenario: Rejection: marks below 60%")).to_be_visible()

    sign_in_officer(page, site_url)
    check(page.get_by_role("rowheader", name="Kavya Nair (demo applicant)")).to_be_visible()

    page.goto(site_url + "/console/case/2")
    summary = page.get_by_role("region", name="Case summary")
    check(summary).to_contain_text("Kavya Nair (demo applicant)")
    check(summary).to_contain_text("Review: marksheet is a blurry, low-contrast scan")
    check(summary.locator("[data-profile-id-row]")).to_have_text("seed-low-confidence")


def test_dates_are_shown_in_indian_standard_time(site_url, page):
    import re

    sign_in_officer(page, site_url)
    for path in ["/console", "/console/case/2"]:
        page.goto(site_url + path)
        page.get_by_text("API up, database ok").wait_for()
        page.wait_for_load_state("networkidle")
        main_text = page.get_by_role("main").inner_text()
        assert re.search(IST_TIME, main_text), path
        assert not re.search(r"\b(AM|PM|GMT|UTC)\b|\d{1,2}/\d{1,2}/\d{2,4}", main_text), path
    audit = page.get_by_role("region", name="Audit history").inner_text()
    assert len(re.findall(IST_TIME, audit)) >= 2
    footer = page.get_by_role("contentinfo").inner_text()
    assert re.search(r"Last updated: \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}", footer)


def test_home_lists_what_you_can_do_here(site_url, page):
    check = expect()
    page.goto(site_url + "/")
    section = page.get_by_role("region", name="What you can do here")
    links = section.get_by_role("link")
    check(links).to_have_count(4)
    hrefs = [links.nth(i).get_attribute("href") for i in range(4)]
    assert hrefs == ["/citizen/apply", "/citizen/upload", "/citizen/track", "/how-it-works"]


# --- Flows ------------------------------------------------------------------------------


def test_rejected_for_the_scholarship_then_approved_for_the_fee_waiver(site_url, page):
    check = expect()
    page.goto(site_url + "/citizen/apply")
    page.get_by_role("combobox", name="Profile").select_option("seed-below-marks")
    check(page).to_have_url(f"{site_url}/citizen/apply?profile=seed-below-marks")
    check(page.get_by_role("navigation", name="Breadcrumb")).to_contain_text("Apply for schemes")

    page.get_by_role("button", name="Apply for State Student Scholarship").click()
    check(page.get_by_text("Not eligible for State Student Scholarship: marks percentage 52%")).to_be_visible()
    check(page.get_by_role("cell", name="Fail")).to_be_visible()

    offer = page.get_by_role("region", name="You may qualify for")
    check(offer).to_be_visible()
    offer.get_by_role("button", name="Apply for Income-Based Fee Waiver").click()
    check(page.get_by_text("Approved for Income-Based Fee Waiver")).to_be_visible()
    check(page.get_by_role("heading", name="Result: Income-Based Fee Waiver")).to_be_visible()

    # Track shows both applications; seeded facts are never labelled live.
    page.get_by_role("navigation", name="Citizen services").get_by_role("link", name="Track your applications").click()
    check(page.get_by_role("heading", level=1)).to_have_text("Track your applications")
    check(page.get_by_role("rowheader", name="State Student Scholarship")).to_be_visible()
    check(page.get_by_role("rowheader", name="Income-Based Fee Waiver")).to_be_visible()
    page.goto(site_url + "/citizen/upload?profile=seed-below-marks")
    main = page.get_by_role("main")
    check(main.get_by_text("seed fixture · no model").first).to_be_visible()
    check(main.get_by_text("live ·")).to_have_count(0)  # no seeded fact is labelled live
    assert page.errors == []  # type: ignore[attr-defined]


def test_on_a_phone_the_apply_button_is_on_screen_and_works(site_url, browser):
    check = expect()
    context = browser.new_context(viewport={"width": 375, "height": 812}, is_mobile=True)
    phone = context.new_page()
    phone.goto(site_url + "/citizen/apply?profile=seed-approve")
    button = phone.get_by_role("button", name="Apply for Merit Book Grant")
    check(button).to_be_visible()
    box = button.bounding_box()
    assert box is not None and box["x"] >= 0 and box["x"] + box["width"] <= 375
    button.click()
    check(phone.get_by_role("heading", name="Result: Merit Book Grant")).to_be_visible()
    context.close()


def test_officer_resolves_the_name_mismatch_and_approves(site_url, page):
    check = expect()
    sign_in_officer(page, site_url, name="Test Officer")
    page.get_by_role("link", name="Open case 1, Ishan Rao").click()
    check(page.get_by_role("heading", level=1)).to_have_text("Case #1")
    check(page.get_by_role("heading", name="Case summary")).to_be_visible()

    form = page.get_by_role("form", name="Resolve Name on the income certificate")
    form.get_by_label("Reject: the value is wrong").check()
    form.get_by_label("Reason").fill("Typo on the income certificate")
    form.get_by_role("button", name="Record resolution").click()
    check(page.get_by_text("Suggested verdict now: Approved")).to_be_visible()

    decide = page.get_by_role("form", name="Record an officer decision")
    decide.get_by_label("Approve").check()
    decide.get_by_label("Reason").fill("Name typo resolved")
    decide.get_by_role("button", name="Record decision").click()
    check(page.get_by_text("Decision recorded: Approved")).to_be_visible()
    audit = page.get_by_role("region", name="Audit history")
    check(audit).to_contain_text("Final officer decision: approved")
    check(audit).to_contain_text("Test Officer (officer)")
    assert page.errors == []  # type: ignore[attr-defined]


# --- Judges' feedback: originals kept, private profiles, officer sign-in ---------------------


def test_the_officer_sees_the_original_document_images(site_url, page):
    sign_in_officer(page, site_url)
    page.get_by_role("link", name="Open case 1, Ishan Rao").click()
    originals = page.get_by_role("region", name="Original documents")
    images = originals.get_by_role("img")
    expect()(images).to_have_count(3)
    for i in range(3):
        images.nth(i).scroll_into_view_if_needed()
        expect()(images.nth(i)).to_have_js_property("complete", True)
        assert images.nth(i).evaluate("img => img.naturalWidth") > 100
    expect()(originals).to_contain_text("Not confirmed with the issuing authority")
    assert page.errors == []  # type: ignore[attr-defined]


def test_a_new_profile_stays_private_to_the_browser_that_created_it(site_url, browser):
    check = expect()
    url = site_url + "/citizen/upload?profile=e2e-private"
    owner = browser.new_context(viewport={"width": 1280, "height": 900})
    mine = owner.new_page()
    mine.goto(url)
    sample = mine.get_by_label("Or use a sample document")
    sample.select_option(sample.locator("option", has_text="Marksheet · Arjun Mehta").get_attribute("value"))
    mine.get_by_role("button", name="Upload and read").click()
    check(mine.get_by_text("This profile is private")).to_be_visible()
    mine.reload()
    documents = mine.get_by_role("region", name="Documents on file")
    check(documents.get_by_role("img", name="Original image of the Marksheet")).to_be_visible()
    check(documents).to_contain_text("What \"checked\" means")
    owner.close()

    stranger = browser.new_context(viewport={"width": 1280, "height": 900})
    theirs = stranger.new_page()
    theirs.goto(url)
    check(theirs.get_by_role("region", name="Documents on file")).to_contain_text("No documents on file yet")
    picker = theirs.get_by_role("combobox", name="Profile")
    check(picker.locator("option", has_text="e2e-private")).to_have_count(0)
    stranger.close()


def test_signing_out_locks_the_officer_console(site_url, page):
    check = expect()
    sign_in_officer(page, site_url)
    page.get_by_role("button", name="Sign out").click()
    check(page.get_by_role("heading", name="Officer sign-in")).to_be_visible()
    page.goto(site_url + "/console/case/1")
    check(page.get_by_role("heading", name="Officer sign-in")).to_be_visible()
    check(page.get_by_text("Ishan Rao")).to_have_count(0)
