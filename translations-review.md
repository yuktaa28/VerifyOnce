# Hindi and Marathi translations: review

Every string of the citizen-facing website, in English, Hindi and Marathi, for proofreading.
Generated from `web/public/locales/*.json` by `scripts/translations_review.py`; edit the JSON files, not this file.

How to read it:

- `{name}` is a value filled in on the page (a scheme name, an amount, a date part). Keep it as is.
- `<b>…</b>` is bold text; other `<tag>…</tag>` pairs (such as `<help>…</help>`) are links. Translate the words between the tags.
- `<req>*</req>` is the red required-field star.
- Rows under *Backend sentences* are templates. The website recognises the backend's English sentence (the English column),
  then fills the same values into the Hindi or Marathi template. A sentence with no template stays in English.
- Kept in English on purpose: the officer console, case histories, rule IDs, profile IDs, the `live`, `cache` and
  `seed fixture` badges, and model names.

649 strings in each language.

## Page frame: notice, header, utility bar

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `chrome.skip` | Skip to main content | मुख्य सामग्री पर जाएँ | मुख्य मजकुराकडे जा |
| `chrome.textSize` | Text size | अक्षर आकार | अक्षरांचा आकार |
| `chrome.textSmaller` | Decrease text size | अक्षर का आकार घटाएँ | अक्षरांचा आकार कमी करा |
| `chrome.textReset` | Reset text size | अक्षर का आकार सामान्य करें | अक्षरांचा आकार मूळ करा |
| `chrome.textBigger` | Increase text size | अक्षर का आकार बढ़ाएँ | अक्षरांचा आकार वाढवा |
| `chrome.textSizeStatus` | Text size {size}% | अक्षर आकार {size}% | अक्षरांचा आकार {size}% |
| `chrome.highContrast` | High contrast | उच्च कंट्रास्ट | उच्च कॉन्ट्रास्ट |
| `chrome.language` | Language | भाषा | भाषा |
| `chrome.notice` | Synthetic data - demo only. Never upload real documents. | सिंथेटिक डेटा - केवल डेमो। वास्तविक दस्तावेज़ कभी अपलोड न करें। | सिंथेटिक डेटा - फक्त डेमो. खरी कागदपत्रे कधीही अपलोड करू नका. |
| `chrome.noticeLabel` | Demo notice | डेमो सूचना | डेमो सूचना |
| `chrome.department` | Department of Citizen Services (Demo) | नागरिक सेवा विभाग (डेमो) | नागरी सेवा विभाग (डेमो) |
| `chrome.portal` | VerifyOnce Citizen Service Portal | VerifyOnce नागरिक सेवा पोर्टल | VerifyOnce नागरी सेवा पोर्टल |
| `chrome.tagline` | Check once. Reuse your checked documents for every scheme. | एक बार जाँच। अपने जाँचे गए दस्तावेज़ हर योजना में दोबारा उपयोग करें। | एकदाच तपासणी. तपासलेली कागदपत्रे प्रत्येक योजनेसाठी पुन्हा वापरा. |
| `chrome.demoEnvironment` | Demo environment | डेमो परिवेश | डेमो वातावरण |
| `chrome.seal` | Seal of the Department of Citizen Services (Demo): a shield with a check mark | नागरिक सेवा विभाग (डेमो) की मुहर: सही के निशान वाली ढाल | नागरी सेवा विभागाची (डेमो) मुद्रा: बरोबरच्या खुणेसह ढाल |
| `chrome.utilityNote` | A demonstration portal with synthetic data. Not a real government website. | सिंथेटिक डेटा वाला एक प्रदर्शन पोर्टल। यह कोई वास्तविक सरकारी वेबसाइट नहीं है। | सिंथेटिक डेटा असलेले एक प्रात्यक्षिक पोर्टल. ही खरी सरकारी वेबसाइट नाही. |
| `chrome.noticeMore` | Why this matters | यह क्यों ज़रूरी है | हे का महत्त्वाचे आहे |
| `chrome.demoSub` | Fictional department · synthetic data only | काल्पनिक विभाग · केवल सिंथेटिक डेटा | काल्पनिक विभाग · फक्त सिंथेटिक डेटा |

## Main navigation

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `nav.label` | Main | मुख्य | मुख्य |
| `nav.home` | Home | मुखपृष्ठ | मुख्यपृष्ठ |
| `nav.citizen` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `nav.officer` | Officer console | अधिकारी कंसोल | अधिकारी कन्सोल |
| `nav.how` | How it works | यह कैसे काम करता है | हे कसे काम करते |
| `nav.help` | Help | सहायता | मदत |
| `nav.menu` | Menu | मेन्यू | मेनू |
| `nav.closeMenu` | Close menu | मेन्यू बंद करें | मेनू बंद करा |
| `nav.forOfficers` | For officers | अधिकारियों के लिए | अधिकाऱ्यांसाठी |

## Footer

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `footer.about` | About VerifyOnce | VerifyOnce के बारे में | VerifyOnce विषयी |
| `footer.services` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `footer.help` | Help and accessibility | सहायता और सुगम्यता | मदत आणि सुलभता |
| `footer.policies` | Privacy and terms | गोपनीयता और शर्तें | गोपनीयता आणि अटी |
| `footer.link.how` | How it works | यह कैसे काम करता है | हे कसे काम करते |
| `footer.link.limitations` | Limitations | सीमाएँ | मर्यादा |
| `footer.link.sitemap` | Sitemap | साइटमैप | साइटमॅप |
| `footer.link.apply` | Check eligibility and apply | पात्रता जाँचें और आवेदन करें | पात्रता तपासा आणि अर्ज करा |
| `footer.link.upload` | Upload documents once | दस्तावेज़ एक बार अपलोड करें | कागदपत्रे एकदाच अपलोड करा |
| `footer.link.track` | Track your application | अपने आवेदन की स्थिति देखें | तुमच्या अर्जाची स्थिती पहा |
| `footer.link.officer` | Review queue | समीक्षा कतार | छाननी रांग |
| `footer.link.help` | Help and FAQs | सहायता और सामान्य प्रश्न | मदत आणि वारंवार विचारले जाणारे प्रश्न |
| `footer.link.contact` | Contact (fictional) | संपर्क (काल्पनिक) | संपर्क (काल्पनिक) |
| `footer.link.accessibility` | Accessibility statement | सुगम्यता विवरण | सुलभता निवेदन |
| `footer.link.privacy` | Privacy and responsible use | गोपनीयता और ज़िम्मेदार उपयोग | गोपनीयता आणि जबाबदार वापर |
| `footer.link.terms` | Terms of use | उपयोग की शर्तें | वापराच्या अटी |
| `footer.link.awaiting` | Cases awaiting review | समीक्षा की प्रतीक्षा वाले मामले | छाननीच्या प्रतीक्षेतील प्रकरणे |
| `footer.owned` | Content owned by {department} - fictional, for demonstration only. | सामग्री का स्वामित्व: {department} - काल्पनिक, केवल प्रदर्शन के लिए। | मजकुराची मालकी: {department} - काल्पनिक, फक्त प्रात्यक्षिकासाठी. |
| `footer.updated` | Last updated: {date} | अंतिम अद्यतन: {date} | शेवटचे अद्ययावत: {date} |
| `footer.officer` | Officer console | अधिकारी कंसोल | अधिकारी कन्सोल |
| `footer.blurb` | VerifyOnce checks a citizen's documents once and reuses them for every scheme. It does not yet confirm documents with the authorities that issued them. This is a fictional demonstration: every person, document and scheme on it is synthetic. | VerifyOnce नागरिक के दस्तावेज़ों की एक बार जाँच करता है और हर योजना के लिए उनका दोबारा उपयोग करता है। यह अभी दस्तावेज़ जारी करने वाले प्राधिकरणों से उनकी पुष्टि नहीं करता। यह एक काल्पनिक प्रदर्शन है: इसमें हर व्यक्ति, दस्तावेज़ और योजना सिंथेटिक है। | VerifyOnce नागरिकाच्या कागदपत्रांची एकदाच तपासणी करते आणि प्रत्येक योजनेसाठी ती पुन्हा वापरते. कागदपत्रे देणाऱ्या प्राधिकरणांकडून ते अद्याप त्यांची खात्री करत नाही. हे एक काल्पनिक प्रात्यक्षिक आहे: यातील प्रत्येक व्यक्ती, कागदपत्र आणि योजना सिंथेटिक आहे. |

## System status line

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `status.heading` | System status: | सिस्टम की स्थिति: | प्रणालीची स्थिती: |
| `status.unreachable` | API unreachable: start the server, then reload this page | API उपलब्ध नहीं: सर्वर चालू करें, फिर यह पृष्ठ दोबारा लोड करें | API उपलब्ध नाही: सर्व्हर सुरू करा, नंतर हे पान पुन्हा लोड करा |
| `status.checking` | Checking… | जाँच हो रही है… | तपासणी सुरू आहे… |
| `status.ok` | API up, database ok | API चालू, डेटाबेस ठीक | API सुरू, डेटाबेस ठीक |
| `status.degraded` | API up, {problem} | API चालू, {problem} | API सुरू, {problem} |
| `status.model` | model {provider} · {model} | मॉडल {provider} · {model} | मॉडेल {provider} · {model} |
| `status.live` | extraction live | पठन लाइव | वाचन थेट |
| `status.cache` | extraction cache first | पठन पहले कैश से | वाचन आधी कॅशमधून |
| `status.noKey` | no API key: uploads go to officer review | API कुंजी नहीं: अपलोड अधिकारी समीक्षा में जाएँगे | API की नाही: अपलोड अधिकारी छाननीकडे जातील |
| `status.checks` | confidence ≥ {cutoff}, sharpness ≥ {sharpness}, contrast ≥ {contrast} | विश्वास स्तर ≥ {cutoff}, स्पष्टता ≥ {sharpness}, कंट्रास्ट ≥ {contrast} | विश्वास पातळी ≥ {cutoff}, स्पष्टता ≥ {sharpness}, कॉन्ट्रास्ट ≥ {contrast} |
| `status.publicOn` | public demo on (officer pages need an officer sign-in) | सार्वजनिक डेमो चालू (अधिकारी पृष्ठों के लिए अधिकारी साइन-इन आवश्यक) | सार्वजनिक डेमो सुरू (अधिकारी पानांसाठी अधिकारी साइन-इन आवश्यक) |
| `status.publicOnOff` | public demo on (officer actions off) | सार्वजनिक डेमो चालू (अधिकारी कार्य बंद) | सार्वजनिक डेमो सुरू (अधिकारी कृती बंद) |
| `status.publicOff` | public demo off | सार्वजनिक डेमो बंद | सार्वजनिक डेमो बंद |
| `status.explanationsOn` | explanations on | व्याख्याएँ चालू | स्पष्टीकरणे सुरू |
| `status.explanationsOff` | explanations off | व्याख्याएँ बंद | स्पष्टीकरणे बंद |
| `status.uploads` | uploads {types} up to {mb} MB | अपलोड {types}, अधिकतम {mb} MB | अपलोड {types}, कमाल {mb} MB |
| `status.or` |  or  |  या  |  किंवा  |
| `status.details` | Technical details | तकनीकी विवरण | तांत्रिक तपशील |

## Common interface text

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `ui.loading` | Loading… | लोड हो रहा है… | लोड होत आहे… |
| `ui.loadFailed` | Could not load this | यह लोड नहीं हो सका | हे लोड होऊ शकले नाही |
| `ui.alert.info` | Information | सूचना | माहिती |
| `ui.alert.success` | Success | सफल | यशस्वी |
| `ui.alert.warning` | Warning | चेतावनी | इशारा |
| `ui.alert.error` | Error | त्रुटि | त्रुटी |
| `ui.breadcrumb` | Breadcrumb | पृष्ठ मार्ग | पान मार्ग |
| `ui.home` | Home | मुखपृष्ठ | मुख्यपृष्ठ |
| `ui.required` | (required) | (अनिवार्य) | (आवश्यक) |
| `ui.requiredNote` | Fields marked <req>*</req> are required. | <req>*</req> चिह्नित फ़ील्ड अनिवार्य हैं। | <req>*</req> खूण असलेली क्षेत्रे आवश्यक आहेत. |
| `ui.refresh` | Refresh | रीफ़्रेश करें | रीफ्रेश करा |
| `ui.related` | Related pages | संबंधित पृष्ठ | संबंधित पाने |
| `ui.step.done` | Completed | पूर्ण | पूर्ण |
| `ui.step.current` | In progress | जारी है | सुरू आहे |
| `ui.step.todo` | Not yet | अभी नहीं | अद्याप नाही |
| `ui.step.skipped` | Not needed | आवश्यक नहीं | आवश्यक नाही |

## Translation notes

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `i18n.note` | This page is translated for the demonstration. The English text is the reference. | यह पृष्ठ प्रदर्शन के लिए अनुवादित है। अंग्रेज़ी पाठ ही प्रामाणिक संदर्भ है। | हे पान प्रात्यक्षिकासाठी अनुवादित केले आहे. इंग्रजी मजकूर हाच अधिकृत संदर्भ आहे. |
| `i18n.officerEnglish` | The officer console is shown in English only. | अधिकारी कंसोल केवल अंग्रेज़ी में उपलब्ध है। | अधिकारी कन्सोल फक्त इंग्रजीत उपलब्ध आहे. |
| `i18n.historyEnglish` | The history is shown in English only. | इतिहास केवल अंग्रेज़ी में दिखाया जाता है। | इतिहास फक्त इंग्रजीत दाखवला जातो. |
| `i18n.englishOnly` | This explanation is available in English only. | यह व्याख्या केवल अंग्रेज़ी में उपलब्ध है। | हे स्पष्टीकरण फक्त इंग्रजीत उपलब्ध आहे. |

## Verdicts

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `verdict.approve` | Approved | स्वीकृत | मंजूर |
| `verdict.reject` | Not eligible | पात्र नहीं | पात्र नाही |
| `verdict.needs_human_review` | Needs officer review | अधिकारी समीक्षा आवश्यक | अधिकाऱ्याकडून छाननी आवश्यक |

## Fact statuses

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `fact.verified` | Checked | जाँचा गया | तपासलेले |
| `fact.flagged` | Flagged | चिह्नित | चिन्हांकित |
| `fact.rejected` | Rejected by officer | अधिकारी द्वारा अस्वीकृत | अधिकाऱ्याने नाकारलेले |
| `fact.unverified` | Not checked | जाँचा नहीं गया | तपासलेले नाही |

## Application statuses

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `appStatus.awaiting` | awaiting officer decision | अधिकारी के निर्णय की प्रतीक्षा | अधिकाऱ्याच्या निर्णयाच्या प्रतीक्षेत |
| `appStatus.officer` | decided by officer | अधिकारी द्वारा निर्णीत | अधिकाऱ्याने निर्णय घेतला |
| `appStatus.automatic` | decided automatically | स्वचालित रूप से निर्णीत | स्वयंचलितपणे निर्णय |

## Field names

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `field.name` | Name | नाम | नाव |
| `field.date_of_birth` | Date of birth | जन्म तिथि | जन्मतारीख |
| `field.state` | State | राज्य | राज्य |
| `field.annual_income_inr` | Annual income | वार्षिक आय | वार्षिक उत्पन्न |
| `field.marks_percent` | Marks | अंक | गुण |
| `field.id_last4` | ID number | पहचान संख्या | ओळख क्रमांक |
| `field.name.long` | Name | नाम | नाव |
| `field.date_of_birth.long` | Date of birth | जन्म तिथि | जन्मतारीख |
| `field.state.long` | State | राज्य | राज्य |
| `field.annual_income_inr.long` | Annual income | वार्षिक आय | वार्षिक उत्पन्न |
| `field.marks_percent.long` | Marks percentage | अंक प्रतिशत | गुणांची टक्केवारी |
| `field.id_last4.long` | ID number (last 4 digits) | पहचान संख्या (अंतिम 4 अंक) | ओळख क्रमांक (शेवटचे 4 अंक) |

## Document names

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `doc.identity_card` | Identity card | पहचान पत्र | ओळखपत्र |
| `doc.income_certificate` | Income certificate | आय प्रमाण पत्र | उत्पन्नाचा दाखला |
| `doc.marksheet` | Marksheet | अंकपत्र | गुणपत्रिका |
| `doc.unknown` | Document | दस्तावेज़ | कागदपत्र |

## Values

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `value.unreadable` | — unreadable — | — पढ़ा नहीं जा सका — | — वाचता आले नाही — |

## Image quality

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `quality.notMeasured` | Image quality: not measured | छवि गुणवत्ता: मापी नहीं गई | प्रतिमेची गुणवत्ता: मोजली नाही |
| `quality.seed` | Image quality: {result} (seed label) | छवि गुणवत्ता: {result} (सीड लेबल) | प्रतिमेची गुणवत्ता: {result} (सीड लेबल) |
| `quality.line` | Image quality: sharpness {sharpness} (min {minSharpness}), contrast {contrast} (min {minContrast}) → {result} | छवि गुणवत्ता: स्पष्टता {sharpness} (न्यूनतम {minSharpness}), कंट्रास्ट {contrast} (न्यूनतम {minContrast}) → {result} | प्रतिमेची गुणवत्ता: स्पष्टता {sharpness} (किमान {minSharpness}), कॉन्ट्रास्ट {contrast} (किमान {minContrast}) → {result} |
| `quality.ok` | ok | ठीक | ठीक |
| `quality.low` | LOW QUALITY | निम्न गुणवत्ता | कमी गुणवत्ता |
| `quality.lowLong` | LOW QUALITY: blurry or low-contrast | निम्न गुणवत्ता: धुंधली या कम कंट्रास्ट वाली | कमी गुणवत्ता: धूसर किंवा कमी कॉन्ट्रास्ट |

## Who did something

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `actor.evaluator` | Rules engine | नियम इंजन | नियम इंजिन |
| `actor.demoReset` | Demo setup | डेमो सेटअप | डेमो सेटअप |
| `actor.officer` | {name} (officer) | {name} (अधिकारी) | {name} (अधिकारी) |
| `actor.citizen` | {name} (citizen) | {name} (नागरिक) | {name} (नागरिक) |

## Dates and times

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `date.time` | {day} {month} {year}, {hour}:{minute} {period} IST | {day} {month} {year}, {period} {hour}:{minute} IST | {day} {month} {year}, {hour}:{minute} {period} IST |
| `date.day` | {day} {month} {year} | {day} {month} {year} | {day} {month} {year} |
| `date.am` | am | पूर्वाह्न | म.पू. |
| `date.pm` | pm | अपराह्न | म.उ. |
| `date.month.1` | Jan | जन॰ | जाने |
| `date.month.2` | Feb | फ़र॰ | फेब्रु |
| `date.month.3` | Mar | मार्च | मार्च |
| `date.month.4` | Apr | अप्रैल | एप्रि |
| `date.month.5` | May | मई | मे |
| `date.month.6` | Jun | जून | जून |
| `date.month.7` | Jul | जुल॰ | जुलै |
| `date.month.8` | Aug | अग॰ | ऑग |
| `date.month.9` | Sep | सित॰ | सप्टें |
| `date.month.10` | Oct | अक्तू॰ | ऑक्टो |
| `date.month.11` | Nov | नव॰ | नोव्हें |
| `date.month.12` | Dec | दिस॰ | डिसें |

## Applicant names

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `applicant.label` | {name} (demo applicant) | {name} (डेमो आवेदक) | {name} (डेमो अर्जदार) |
| `applicant.labelUnverified` | {name} (demo applicant, name not checked) | {name} (डेमो आवेदक, नाम जाँचा नहीं गया) | {name} (डेमो अर्जदार, नाव तपासलेले नाही) |
| `applicant.demo` | Demo applicant | डेमो आवेदक | डेमो अर्जदार |
| `applicant.new` | New applicant “{id}” | नया आवेदक “{id}” | नवीन अर्जदार “{id}” |

## Facts table

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `facts.none` | No fields were read from this document. | इस दस्तावेज़ से कोई फ़ील्ड नहीं पढ़ा गया। | या कागदपत्रातून कोणतेही क्षेत्र वाचले गेले नाही. |
| `facts.col.document` | Document | दस्तावेज़ | कागदपत्र |
| `facts.col.field` | Field | फ़ील्ड | क्षेत्र |
| `facts.col.value` | Value | मान | मूल्य |
| `facts.col.confidence` | Confidence | विश्वास स्तर | विश्वास पातळी |
| `facts.col.status` | Status | स्थिति | स्थिती |
| `facts.col.source` | Source | स्रोत | स्रोत |
| `facts.col.why` | Why flagged | चिह्नित करने का कारण | चिन्हांकित करण्याचे कारण |

## Rules table

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `rules.caption` | Rules checked | जाँचे गए नियम | तपासलेले नियम |
| `rules.col.rule` | Rule | नियम | नियम |
| `rules.col.value` | Value found | प्राप्त मान | आढळलेले मूल्य |
| `rules.col.source` | Source document | स्रोत दस्तावेज़ | स्रोत कागदपत्र |
| `rules.col.result` | Result | परिणाम | निकाल |
| `rules.pass` | Pass | शर्त पूरी | अट पूर्ण |
| `rules.fail` | Fail | शर्त पूरी नहीं | अट अपूर्ण |
| `rules.unresolved` | Unresolved | अनिर्णीत | अनिर्णित |

## Evidence problems (short labels)

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `issue.missing` | missing | अनुपलब्ध | उपलब्ध नाही |
| `issue.invalid` | unreadable | पढ़ा नहीं जा सका | वाचता आले नाही |
| `issue.low_quality_image` | blurry scan | धुंधला स्कैन | धूसर स्कॅन |
| `issue.low_confidence` | low confidence | कम विश्वास स्तर | कमी विश्वास पातळी |
| `issue.conflict` | conflict | विरोधाभास | विसंगती |

## Explanations

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `explain.plain` | In plain words | सरल शब्दों में | सोप्या शब्दांत |
| `explain.officer` | Officer brief | अधिकारी हेतु सारांश | अधिकाऱ्यासाठी सारांश |
| `explain.generated` | Generated by {model}; the verdict was decided by the rules. | {model} द्वारा तैयार; निर्णय नियमों ने लिया। | तयार करणारे: {model}; निर्णय नियमांनी घेतला. |
| `explain.template` | Template explanation; the verdict was decided by the rules. | मानक व्याख्या; निर्णय नियमों ने लिया। | प्रमाणित स्पष्टीकरण; निर्णय नियमांनी घेतला. |
| `explain.theModel` | the model | मॉडल | मॉडेल |

## Decision panel

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `decision.ruleset` | Ruleset {version} | नियमावली {version} | नियमावली {version} |
| `decision.whyOfficer` | Why it needs an officer | अधिकारी समीक्षा क्यों आवश्यक है | अधिकाऱ्याकडून छाननी का आवश्यक आहे |
| `decision.rulesChecked` | Rules checked | जाँचे गए नियम | तपासलेले नियम |
| `decision.decidedBy` | Decided by {actor} · {time} · decision #{id} | निर्णयकर्ता: {actor} · {time} · निर्णय #{id} | निर्णय: {actor} · {time} · निर्णय #{id} |
| `decision.supersedes` |  (supersedes #{id}) |  (निर्णय #{id} के स्थान पर) |  (निर्णय #{id} ऐवजी) |

## You may qualify for

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `possible.title` | You may qualify for | आप इनके लिए पात्र हो सकते हैं | तुम्ही यांसाठी पात्र असू शकता |
| `possible.lead` | Using the documents already on file. No new upload is needed. | पहले से उपलब्ध दस्तावेज़ों के आधार पर। नया अपलोड आवश्यक नहीं है। | आधीपासून उपलब्ध कागदपत्रांच्या आधारे. नवीन अपलोडची गरज नाही. |
| `possible.apply` | Apply for {scheme} | {scheme} के लिए आवेदन करें | {scheme} या योजनेसाठी अर्ज करा |
| `possible.applying` | Applying… | आवेदन किया जा रहा है… | अर्ज केला जात आहे… |
| `possible.noUpload` | Uses your checked documents. No re-upload. | आपके जाँचे गए दस्तावेज़ों का उपयोग होगा। दोबारा अपलोड नहीं। | तुमची तपासलेली कागदपत्रे वापरली जातील. पुन्हा अपलोड नाही. |

## Home page

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `home.title` | Welcome to the VerifyOnce Citizen Service Portal | VerifyOnce नागरिक सेवा पोर्टल में आपका स्वागत है | VerifyOnce नागरी सेवा पोर्टलवर आपले स्वागत आहे |
| `home.lead` | Upload your documents once. They are checked, then reused for every scheme you apply to. Clear rules decide eligibility, and an officer reviews every uncertain case. | अपने दस्तावेज़ एक बार अपलोड करें। उनकी जाँच होती है और फिर आपके हर आवेदन में उनका उपयोग होता है। पात्रता का निर्णय स्पष्ट नियम करते हैं, और हर अनिश्चित मामले की समीक्षा एक अधिकारी करता है। | तुमची कागदपत्रे एकदाच अपलोड करा. त्यांची तपासणी होते आणि नंतर तुम्ही अर्ज करत असलेल्या प्रत्येक योजनेसाठी ती पुन्हा वापरली जातात. पात्रतेचा निर्णय स्पष्ट नियम घेतात, आणि प्रत्येक अनिश्चित प्रकरणाची छाननी अधिकारी करतात. |
| `home.ctaApply` | Check eligibility and apply | पात्रता जाँचें और आवेदन करें | पात्रता तपासा आणि अर्ज करा |
| `home.canDo` | What you can do here | आप यहाँ क्या कर सकते हैं | तुम्ही येथे काय करू शकता |
| `home.canDo.how` | Learn how decisions are made, and when an officer checks a case. | जानें कि निर्णय कैसे लिए जाते हैं, और कब कोई अधिकारी मामले की जाँच करता है। | निर्णय कसे घेतले जातात, आणि अधिकारी प्रकरण केव्हा तपासतात ते जाणून घ्या. |
| `home.notices` | Announcements and notices | घोषणाएँ और सूचनाएँ | घोषणा आणि सूचना |
| `home.noticeTag.notice` | Notice | सूचना | सूचना |
| `home.noticeTag.scheme` | Scheme update | योजना अद्यतन | योजना अद्ययावत |
| `home.noticeTag.maintenance` | Maintenance | रखरखाव | देखभाल |
| `home.notice.1` | Demo notice: every profile, document and scheme on this portal is fictional. | डेमो सूचना: इस पोर्टल पर हर प्रोफ़ाइल, दस्तावेज़ और योजना काल्पनिक है। | डेमो सूचना: या पोर्टलवरील प्रत्येक प्रोफाइल, कागदपत्र आणि योजना काल्पनिक आहे. |
| `home.notice.2` | Merit Book Grant (demo scheme) is open: marks of at least 75% and family income up to ₹5,00,000. | मेधा पुस्तक अनुदान (डेमो योजना) आरंभ: कम से कम 75% अंक और ₹5,00,000 तक की पारिवारिक आय। | गुणवत्ता पुस्तक अनुदान (डेमो योजना) सुरू: किमान 75% गुण आणि ₹5,00,000 पर्यंत कौटुंबिक उत्पन्न. |
| `home.notice.3` | Scholarship and Fee Waiver (demo) rulesets 2026.2: date of birth now counts as identity evidence. | छात्रवृत्ति और शुल्क माफ़ी (डेमो) नियमावली 2026.2: जन्म तिथि अब पहचान के प्रमाण के रूप में मान्य है। | शिष्यवृत्ती आणि शुल्क माफी (डेमो) नियमावली 2026.2: जन्मतारीख आता ओळखीचा पुरावा म्हणून ग्राह्य आहे. |
| `home.notice.4` | Scheduled reset: the demo database is reset before each presentation. | निर्धारित रीसेट: हर प्रस्तुति से पहले डेमो डेटाबेस रीसेट किया जाता है। | नियोजित रीसेट: प्रत्येक सादरीकरणापूर्वी डेमो डेटाबेस रीसेट केला जातो. |
| `home.service.apply.title` | Check eligibility and apply | पात्रता जाँचें और आवेदन करें | पात्रता तपासा आणि अर्ज करा |
| `home.service.apply.body` | See every rule checked against your documents on file and apply in one step. | अपने उपलब्ध दस्तावेज़ों पर हर नियम की जाँच देखें और एक ही चरण में आवेदन करें। | तुमच्या उपलब्ध कागदपत्रांवर प्रत्येक नियमाची तपासणी पहा आणि एकाच टप्प्यात अर्ज करा. |
| `home.service.apply.action` | Check eligibility | पात्रता जाँचें | पात्रता तपासा |
| `home.service.upload.title` | Upload documents once | दस्तावेज़ एक बार अपलोड करें | कागदपत्रे एकदाच अपलोड करा |
| `home.service.upload.body` | Identity card, income certificate and marksheet. PNG or JPG, up to 3 MB. | पहचान पत्र, आय प्रमाण पत्र और अंकपत्र। PNG या JPG, अधिकतम 3 MB। | ओळखपत्र, उत्पन्नाचा दाखला आणि गुणपत्रिका. PNG किंवा JPG, कमाल 3 MB. |
| `home.service.upload.action` | Upload documents | दस्तावेज़ अपलोड करें | कागदपत्रे अपलोड करा |
| `home.service.track.title` | Track your application | अपने आवेदन की स्थिति देखें | तुमच्या अर्जाची स्थिती पहा |
| `home.service.track.body` | See the status and the decision record for each scheme you applied to. | आपने जिन योजनाओं के लिए आवेदन किया है, उनकी स्थिति और निर्णय रिकॉर्ड देखें। | तुम्ही अर्ज केलेल्या प्रत्येक योजनेची स्थिती आणि निर्णयाची नोंद पहा. |
| `home.service.track.action` | Track an application | आवेदन की स्थिति देखें | अर्जाची स्थिती पहा |
| `home.service.officer.title` | Officer review | अधिकारी समीक्षा | अधिकारी छाननी |
| `home.service.officer.body` | For officers: review uncertain cases and record decisions with reasons. | अधिकारियों के लिए: अनिश्चित मामलों की समीक्षा करें और कारण सहित निर्णय दर्ज करें। | अधिकाऱ्यांसाठी: अनिश्चित प्रकरणांची छाननी करा आणि कारणांसह निर्णय नोंदवा. |
| `home.how` | How it works | यह कैसे काम करता है | हे कसे काम करते |
| `home.howStep` | Step {n}: | चरण {n}: | टप्पा {n}: |
| `home.step.1.title` | Upload your documents once | अपने दस्तावेज़ एक बार अपलोड करें | तुमची कागदपत्रे एकदाच अपलोड करा |
| `home.step.1.body` | Add your identity card, income certificate and marksheet. The image quality is measured and each field is read into a fixed form. Nothing is guessed. | अपना पहचान पत्र, आय प्रमाण पत्र और अंकपत्र जोड़ें। छवि की गुणवत्ता मापी जाती है और हर फ़ील्ड एक निर्धारित प्रारूप में पढ़ी जाती है। कुछ भी अनुमान से नहीं भरा जाता। | तुमचे ओळखपत्र, उत्पन्नाचा दाखला आणि गुणपत्रिका जोडा. प्रतिमेची गुणवत्ता मोजली जाते आणि प्रत्येक क्षेत्र एका ठरलेल्या नमुन्यात वाचले जाते. काहीही अंदाजाने भरले जात नाही. |
| `home.step.2.title` | Checks build a reusable profile | जाँच से दोबारा उपयोग योग्य प्रोफ़ाइल बनती है | तपासणीतून पुन्हा वापरता येणारे प्रोफाइल तयार होते |
| `home.step.2.body` | Each field is checked and the documents are compared with each other. Checked facts form your profile; anything uncertain is flagged for an officer. | हर फ़ील्ड की जाँच होती है और दस्तावेज़ों की आपस में तुलना की जाती है। जाँचे गए तथ्य आपकी प्रोफ़ाइल बनाते हैं; जो कुछ भी अनिश्चित है, वह अधिकारी के लिए चिह्नित किया जाता है। | प्रत्येक क्षेत्र तपासले जाते आणि कागदपत्रांची एकमेकांशी तुलना होते. तपासलेली माहिती तुमचे प्रोफाइल बनवते; अनिश्चित असलेले काहीही अधिकाऱ्यासाठी चिन्हांकित केले जाते. |
| `home.step.3.title` | Apply to schemes with checked documents | जाँचे गए दस्तावेज़ों से योजनाओं के लिए आवेदन करें | तपासलेल्या कागदपत्रांसह योजनांसाठी अर्ज करा |
| `home.step.3.body` | Apply to any scheme without uploading again. Published rules decide, and if one scheme says no, you see the others you may qualify for. | दोबारा अपलोड किए बिना किसी भी योजना के लिए आवेदन करें। प्रकाशित नियम निर्णय लेते हैं, और अगर एक योजना में आप पात्र नहीं हैं, तो आपको वे अन्य योजनाएँ दिखती हैं जिनके लिए आप पात्र हो सकते हैं। | पुन्हा अपलोड न करता कोणत्याही योजनेसाठी अर्ज करा. प्रकाशित नियम निर्णय घेतात, आणि एखाद्या योजनेसाठी तुम्ही पात्र नसल्यास, तुम्ही पात्र ठरू शकता अशा इतर योजना दिसतात. |
| `home.howLink` | Read how decisions are made, and the limitations | जानें कि निर्णय कैसे लिए जाते हैं, और इसकी सीमाएँ | निर्णय कसे घेतले जातात आणि मर्यादा कोणत्या आहेत ते वाचा |
| `home.quick.officer` | Officer review queue | अधिकारी समीक्षा कतार | अधिकारी छाननी रांग |
| `home.helpTitle` | Help and support | सहायता और समर्थन | मदत आणि सहाय्य |
| `home.help.1` | New to the portal? The <help>Help and FAQs</help> page explains documents, file types and what each status means. | पोर्टल पर नए हैं? <help>सहायता और सामान्य प्रश्न</help> पृष्ठ पर दस्तावेज़, फ़ाइल के प्रकार और हर स्थिति का अर्थ समझाया गया है। | पोर्टलवर नवीन आहात? <help>मदत आणि वारंवार विचारले जाणारे प्रश्न</help> या पानावर कागदपत्रे, फाइलचे प्रकार आणि प्रत्येक स्थितीचा अर्थ समजावून सांगितला आहे. |
| `home.help.2` | For accessibility needs, read the <a11y>accessibility statement</a11y>. Use the text size, high contrast and language controls at the top of every page. | सुगम्यता संबंधी आवश्यकताओं के लिए <a11y>सुगम्यता विवरण</a11y> पढ़ें। हर पृष्ठ के ऊपर अक्षर आकार, उच्च कंट्रास्ट और भाषा के विकल्पों का उपयोग करें। | सुलभतेच्या गरजांसाठी <a11y>सुलभता निवेदन</a11y> वाचा. प्रत्येक पानाच्या वर अक्षरांचा आकार, उच्च कॉन्ट्रास्ट आणि भाषेचे पर्याय वापरा. |
| `home.help.3` | This is a fictional demonstration. <contact>Contact details</contact> are for illustration only. | यह एक काल्पनिक प्रदर्शन है। <contact>संपर्क विवरण</contact> केवल उदाहरण के लिए हैं। | हे एक काल्पनिक प्रात्यक्षिक आहे. <contact>संपर्क तपशील</contact> फक्त उदाहरणासाठी आहेत. |
| `home.eyebrow` | Citizen Service Portal | नागरिक सेवा पोर्टल | नागरी सेवा पोर्टल |
| `home.heroStatement` | Upload your documents once. Use them across multiple government schemes. | अपने दस्तावेज़ एक बार अपलोड करें। उन्हें कई सरकारी योजनाओं में उपयोग करें। | तुमची कागदपत्रे एकदाच अपलोड करा. ती अनेक सरकारी योजनांसाठी वापरा. |
| `home.ctaUpload` | Upload documents | दस्तावेज़ अपलोड करें | कागदपत्रे अपलोड करा |
| `home.ctaHow` | Understand the process first | पहले प्रक्रिया समझें | आधी प्रक्रिया समजून घ्या |
| `home.flow.caption` | One checked profile, many applications | एक जाँची गई प्रोफ़ाइल, कई आवेदन | एक तपासलेले प्रोफाइल, अनेक अर्ज |
| `home.flow.docs` | Your documents | आपके दस्तावेज़ | तुमची कागदपत्रे |
| `home.flow.profile` | Checked profile | जाँची गई प्रोफ़ाइल | तपासलेले प्रोफाइल |
| `home.flow.profileBody` | Each field is checked once and recorded with its source. | हर फ़ील्ड की एक बार जाँच होती है और उसके स्रोत के साथ दर्ज की जाती है। | प्रत्येक क्षेत्राची एकदाच तपासणी होते आणि त्याच्या स्रोतासह नोंद होते. |
| `home.flow.schemes` | Schemes you can apply to | योजनाएँ जिनके लिए आप आवेदन कर सकते हैं | तुम्ही अर्ज करू शकता अशा योजना |
| `home.flow.reuse` | Same documents, no re-upload | वही दस्तावेज़, दोबारा अपलोड नहीं | तीच कागदपत्रे, पुन्हा अपलोड नाही |
| `home.servicesEyebrow` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `home.notSure` | Not sure where to start? | समझ नहीं आ रहा कहाँ से शुरू करें? | कुठून सुरुवात करावी हे कळत नाही? |
| `home.howEyebrow` | Three steps | तीन चरण | तीन टप्पे |
| `home.officers.title` | For officers | अधिकारियों के लिए | अधिकाऱ्यांसाठी |

## Citizen services

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `citizen.title` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `citizen.lead` | Upload your documents once, then apply to any scheme. Every fact shows where it came from. | अपने दस्तावेज़ एक बार अपलोड करें, फिर किसी भी योजना के लिए आवेदन करें। हर तथ्य के साथ उसका स्रोत दिखाया जाता है। | तुमची कागदपत्रे एकदाच अपलोड करा, नंतर कोणत्याही योजनेसाठी अर्ज करा. प्रत्येक माहितीसोबत तिचा स्रोत दाखवला जातो. |
| `citizen.nav` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `citizen.overview` | Overview | सारांश | सारांश |
| `citizen.task.upload` | Upload documents | दस्तावेज़ अपलोड करें | कागदपत्रे अपलोड करा |
| `citizen.task.upload.body` | Add an identity card, income certificate or marksheet, and see what was read. | पहचान पत्र, आय प्रमाण पत्र या अंकपत्र जोड़ें, और देखें कि क्या पढ़ा गया। | ओळखपत्र, उत्पन्नाचा दाखला किंवा गुणपत्रिका जोडा, आणि काय वाचले गेले ते पहा. |
| `citizen.task.apply` | Apply for schemes | योजनाओं के लिए आवेदन करें | योजनांसाठी अर्ज करा |
| `citizen.task.apply.body` | Check eligibility against every rule and apply with your documents on file. | हर नियम पर पात्रता जाँचें और अपने उपलब्ध दस्तावेज़ों से आवेदन करें। | प्रत्येक नियमानुसार पात्रता तपासा आणि तुमच्या उपलब्ध कागदपत्रांसह अर्ज करा. |
| `citizen.task.track` | Track your applications | अपने आवेदनों की स्थिति देखें | तुमच्या अर्जांची स्थिती पहा |
| `citizen.task.track.body` | See the status and the full decision record of each application. | हर आवेदन की स्थिति और पूरा निर्णय रिकॉर्ड देखें। | प्रत्येक अर्जाची स्थिती आणि निर्णयाची संपूर्ण नोंद पहा. |
| `citizen.chooseTitle` | Choose a profile to continue | आगे बढ़ने के लिए प्रोफ़ाइल चुनें | पुढे जाण्यासाठी प्रोफाइल निवडा |
| `citizen.chooseBody` | Select a synthetic profile above, or start a new one. | ऊपर कोई सिंथेटिक प्रोफ़ाइल चुनें, या नई प्रोफ़ाइल शुरू करें। | वर एखादे सिंथेटिक प्रोफाइल निवडा, किंवा नवीन प्रोफाइल सुरू करा. |
| `citizen.step2` | Step 2: choose a service | चरण 2: सेवा चुनें | टप्पा 2: सेवा निवडा |
| `citizen.helpTitle` | Need help? | सहायता चाहिए? | मदत हवी आहे? |
| `citizen.helpBody` | The <help>help guide</help> explains documents, file types and what each status means. | <help>सहायता मार्गदर्शिका</help> दस्तावेज़, फ़ाइल प्रकार और हर स्थिति का अर्थ समझाती है। | <help>मदत मार्गदर्शिका</help> कागदपत्रे, फाइलचे प्रकार आणि प्रत्येक स्थितीचा अर्थ स्पष्ट करते. |
| `citizen.progress` | Your applicant dashboard | आपका आवेदक डैशबोर्ड | तुमचा अर्जदार डॅशबोर्ड |
| `citizen.stat.documents` | Documents on file | उपलब्ध दस्तावेज़ | उपलब्ध कागदपत्रे |
| `citizen.stat.ofThree` | {n} of 3 | 3 में से {n} | 3 पैकी {n} |
| `citizen.stat.verified` | Fully checked | पूरी तरह जाँचे गए | पूर्ण तपासलेली |
| `citizen.stat.applications` | Applications | आवेदन | अर्ज |
| `citizen.stat.awaiting` | With an officer | अधिकारी के पास | अधिकाऱ्याकडे |
| `citizen.docs` | Document checklist | दस्तावेज़ सूची | कागदपत्रांची यादी |
| `citizen.doc.none` | Not uploaded | अपलोड नहीं किया | अपलोड केलेले नाही |
| `citizen.doc.verified` | Checked | जाँचा गया | तपासलेले |
| `citizen.doc.flagged` | Flagged for officer check | अधिकारी जाँच के लिए चिह्नित | अधिकाऱ्याच्या तपासणीसाठी चिन्हांकित |
| `citizen.doc.rejected` | Value rejected by officer | अधिकारी ने मान अस्वीकार किया | अधिकाऱ्याने मूल्य नाकारले |
| `citizen.doc.uploaded` | Uploaded, not checked | अपलोड किया, जाँचा नहीं गया | अपलोड केले, तपासलेले नाही |
| `citizen.doc.fields` | {verified} of {total} fields checked | {total} में से {verified} फ़ील्ड जाँची गईं | {total} पैकी {verified} क्षेत्रे तपासलेली |
| `citizen.doc.uploadThis` | Upload now | अभी अपलोड करें | आता अपलोड करा |
| `citizen.services` | Services for this applicant | इस आवेदक के लिए सेवाएँ | या अर्जदारासाठी सेवा |
| `citizen.next` | Next step | अगला चरण | पुढचा टप्पा |
| `citizen.next.upload` | Upload your documents | अपने दस्तावेज़ अपलोड करें | तुमची कागदपत्रे अपलोड करा |
| `citizen.next.upload.body` | Start with an identity card, an income certificate and a marksheet. Each is read once and reused for every scheme. | पहचान पत्र, आय प्रमाण पत्र और अंकपत्र से शुरू करें। हर दस्तावेज़ एक बार पढ़ा जाता है और हर योजना के लिए दोबारा उपयोग होता है। | ओळखपत्र, उत्पन्नाचा दाखला आणि गुणपत्रिकेपासून सुरुवात करा. प्रत्येक कागदपत्र एकदाच वाचले जाते आणि प्रत्येक योजनेसाठी पुन्हा वापरले जाते. |
| `citizen.next.upload.action` | Upload documents | दस्तावेज़ अपलोड करें | कागदपत्रे अपलोड करा |
| `citizen.next.review` | Some fields are flagged | कुछ फ़ील्ड चिह्नित हैं | काही क्षेत्रे चिन्हांकित आहेत |
| `citizen.next.review.body` | You can still apply. An officer will check the flagged fields before a decision. A clearer image may avoid this. | आप फिर भी आवेदन कर सकते हैं। निर्णय से पहले एक अधिकारी चिह्नित फ़ील्ड की जाँच करेगा। अधिक साफ़ छवि से इससे बचा जा सकता है। | तुम्ही तरीही अर्ज करू शकता. निर्णयापूर्वी अधिकारी चिन्हांकित क्षेत्रे तपासतील. अधिक स्पष्ट प्रतिमेमुळे हे टाळता येऊ शकते. |
| `citizen.next.review.action` | Apply for schemes | योजनाओं के लिए आवेदन करें | योजनांसाठी अर्ज करा |
| `citizen.next.apply` | Apply for a scheme | किसी योजना के लिए आवेदन करें | एखाद्या योजनेसाठी अर्ज करा |
| `citizen.next.apply.body` | Your documents are on file. See which schemes you qualify for and apply in one step. | आपके दस्तावेज़ उपलब्ध हैं। देखें कि आप किन योजनाओं के लिए पात्र हैं और एक ही चरण में आवेदन करें। | तुमची कागदपत्रे उपलब्ध आहेत. तुम्ही कोणत्या योजनांसाठी पात्र आहात ते पहा आणि एकाच टप्प्यात अर्ज करा. |
| `citizen.next.apply.action` | Apply for schemes | योजनाओं के लिए आवेदन करें | योजनांसाठी अर्ज करा |
| `citizen.next.waiting` | An officer is reviewing your case | एक अधिकारी आपके मामले की समीक्षा कर रहा है | अधिकारी तुमच्या प्रकरणाची छाननी करत आहेत |
| `citizen.next.waiting.body` | Applications with an officer: {n}. No action is needed from you now. | अधिकारी के पास आवेदन: {n}। अभी आपको कुछ करने की आवश्यकता नहीं है। | अधिकाऱ्याकडे असलेले अर्ज: {n}. आत्ता तुम्हाला काहीही करण्याची गरज नाही. |
| `citizen.next.waiting.action` | Track applications | आवेदनों की स्थिति देखें | अर्जांची स्थिती पहा |
| `citizen.next.track` | Follow your applications | अपने आवेदनों पर नज़र रखें | तुमच्या अर्जांचा मागोवा घ्या |
| `citizen.next.track.body` | Applications on record: {n}. See each decision, rule by rule, and its history. | दर्ज आवेदन: {n}। हर निर्णय, नियम दर नियम, और उसका इतिहास देखें। | नोंदवलेले अर्ज: {n}. प्रत्येक निर्णय, नियमानुसार, आणि त्याचा इतिहास पहा. |
| `citizen.next.track.action` | Track applications | आवेदनों की स्थिति देखें | अर्जांची स्थिती पहा |

## Profile picker

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `picker.titleStep` | Step 1: choose an applicant profile | चरण 1: आवेदक प्रोफ़ाइल चुनें | टप्पा 1: अर्जदाराचे प्रोफाइल निवडा |
| `picker.title` | Applicant profile | आवेदक प्रोफ़ाइल | अर्जदाराचे प्रोफाइल |
| `picker.loading` | Loading profiles… | प्रोफ़ाइल लोड हो रही हैं… | प्रोफाइल लोड होत आहेत… |
| `picker.profile` | Profile | प्रोफ़ाइल | प्रोफाइल |
| `picker.select` | Select a profile… | प्रोफ़ाइल चुनें… | प्रोफाइल निवडा… |
| `picker.scenario` | Scenario: {scenario}. | परिदृश्य: {scenario}। | परिस्थिती: {scenario}. |
| `picker.documents` | {n} documents on file. | {n} दस्तावेज़ उपलब्ध। | {n} कागदपत्रे उपलब्ध. |
| `picker.documentsOne` | 1 document on file. | 1 दस्तावेज़ उपलब्ध। | 1 कागदपत्र उपलब्ध. |
| `picker.try` | Demo applicants already have checked documents. Try <b>{name}</b> to see a rejection followed by a one-click fee waiver. | डेमो आवेदकों के दस्तावेज़ पहले से जाँचे गए हैं। अस्वीकृति और उसके बाद एक क्लिक में शुल्क माफ़ी देखने के लिए <b>{name}</b> को चुनें। | डेमो अर्जदारांची कागदपत्रे आधीच तपासलेली आहेत. नामंजुरी आणि त्यानंतर एका क्लिकमध्ये शुल्क माफी पाहण्यासाठी <b>{name}</b> निवडा. |
| `picker.hintGeneric` | Demo applicants already have checked documents on file. | डेमो आवेदकों के जाँचे गए दस्तावेज़ पहले से उपलब्ध हैं। | डेमो अर्जदारांची तपासलेली कागदपत्रे आधीच उपलब्ध आहेत. |
| `picker.newLabel` | Or start a new profile | या नई प्रोफ़ाइल शुरू करें | किंवा नवीन प्रोफाइल सुरू करा |
| `picker.start` | Start | शुरू करें | सुरू करा |
| `picker.newHint` | Letters, numbers, hyphens or underscores. | अक्षर, अंक, हाइफ़न या अंडरस्कोर। | अक्षरे, अंक, हायफन किंवा अंडरस्कोर. |
| `picker.newError` | Use 2 to 40 letters, numbers, hyphens or underscores, for example demo-live. | 2 से 40 अक्षर, अंक, हाइफ़न या अंडरस्कोर का उपयोग करें, जैसे demo-live। | 2 ते 40 अक्षरे, अंक, हायफन किंवा अंडरस्कोर वापरा, उदा. demo-live. |
| `picker.newAlert` | New profile <b>{id}</b>: upload its documents first. It is saved with the first upload. | नई प्रोफ़ाइल <b>{id}</b>: पहले इसके दस्तावेज़ अपलोड करें। पहले अपलोड के साथ यह सहेजी जाती है। | नवीन प्रोफाइल <b>{id}</b>: आधी याची कागदपत्रे अपलोड करा. पहिल्या अपलोडसोबत ते जतन होते. |
| `picker.current` | Current applicant | वर्तमान आवेदक | सध्याचा अर्जदार |
| `picker.change` | Change applicant | आवेदक बदलें | अर्जदार बदला |
| `picker.keep` | Keep this applicant | यही आवेदक रखें | हाच अर्जदार ठेवा |
| `picker.demoApplicants` | Demo applicants | डेमो आवेदक | डेमो अर्जदार |
| `picker.demoHint` | Choose a fictional applicant. Their synthetic documents are already on file. | कोई काल्पनिक आवेदक चुनें। उनके सिंथेटिक दस्तावेज़ पहले से उपलब्ध हैं। | एखादा काल्पनिक अर्जदार निवडा. त्यांची सिंथेटिक कागदपत्रे आधीपासून उपलब्ध आहेत. |

## Upload documents

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `upload.title` | Upload documents | दस्तावेज़ अपलोड करें | कागदपत्रे अपलोड करा |
| `upload.lead` | Each document is read once and reused for every scheme. PNG or JPG, up to 3 MB. | हर दस्तावेज़ एक बार पढ़ा जाता है और हर योजना में दोबारा उपयोग होता है। PNG या JPG, अधिकतम 3 MB। | प्रत्येक कागदपत्र एकदाच वाचले जाते आणि प्रत्येक योजनेसाठी पुन्हा वापरले जाते. PNG किंवा JPG, कमाल 3 MB. |
| `upload.panel` | Upload a document | एक दस्तावेज़ अपलोड करें | एक कागदपत्र अपलोड करा |
| `upload.docsOnFile` | Documents on file | उपलब्ध दस्तावेज़ | उपलब्ध कागदपत्रे |
| `upload.loadingDocs` | Loading documents… | दस्तावेज़ लोड हो रहे हैं… | कागदपत्रे लोड होत आहेत… |
| `upload.noDocs` | No documents yet. Upload an identity card, an income certificate and a marksheet. | अभी कोई दस्तावेज़ नहीं है। पहचान पत्र, आय प्रमाण पत्र और अंकपत्र अपलोड करें। | अद्याप कोणतेही कागदपत्र नाही. ओळखपत्र, उत्पन्नाचा दाखला आणि गुणपत्रिका अपलोड करा. |
| `upload.docCaption` | Fields read from the {doc} | {doc} से पढ़े गए फ़ील्ड | {doc} या कागदपत्रातून वाचलेली क्षेत्रे |
| `upload.extractionError` | Extraction error: | पठन त्रुटि: | वाचनातील त्रुटी: |
| `upload.docType` | Document type | दस्तावेज़ का प्रकार | कागदपत्राचा प्रकार |
| `upload.image` | Document image | दस्तावेज़ की छवि | कागदपत्राची प्रतिमा |
| `upload.dropHere` | Drag and drop an image here | छवि को यहाँ खींचकर छोड़ें | प्रतिमा येथे ओढून सोडा |
| `upload.ready` | {kb} KB · ready to upload | {kb} KB · अपलोड के लिए तैयार | {kb} KB · अपलोडसाठी तयार |
| `upload.limits` | PNG or JPG, up to {mb} MB. | PNG या JPG, अधिकतम {mb} MB। | PNG किंवा JPG, कमाल {mb} MB. |
| `upload.choose` | Choose a file | फ़ाइल चुनें | फाइल निवडा |
| `upload.chooseOther` | Choose a different file | दूसरी फ़ाइल चुनें | दुसरी फाइल निवडा |
| `upload.preview` | Preview of the selected file, {name} | चुनी गई फ़ाइल का पूर्वावलोकन, {name} | निवडलेल्या फाइलचे पूर्वावलोकन, {name} |
| `upload.sample` | Or use a sample document | या नमूना दस्तावेज़ का उपयोग करें | किंवा नमुना कागदपत्र वापरा |
| `upload.sampleChoose` | Choose a synthetic sample… | सिंथेटिक नमूना चुनें… | सिंथेटिक नमुना निवडा… |
| `upload.sampleLoading` | Loading samples… | नमूने लोड हो रहे हैं… | नमुने लोड होत आहेत… |
| `upload.cached` | cached reading | कैश में पढ़ा हुआ | कॅशमधील वाचन |
| `upload.notCached` | not cached | कैश में नहीं | कॅशमध्ये नाही |
| `upload.sampleHint` | Samples marked “cached reading” were read by the model in an earlier real run; their result is replayed and labelled <b>cache</b>, never live. | “कैश में पढ़ा हुआ” चिह्नित नमूने मॉडल ने पहले के एक वास्तविक रन में पढ़े थे; उनका परिणाम दोबारा दिखाया जाता है और उस पर <b>cache</b> लेबल होता है, कभी live नहीं। | “कॅशमधील वाचन” अशी खूण असलेले नमुने मॉडेलने आधीच्या एका प्रत्यक्ष रनमध्ये वाचले होते; त्यांचा निकाल पुन्हा दाखवला जातो आणि त्यावर <b>cache</b> असे लेबल असते, कधीही live नाही. |
| `upload.sampleOwner.injection` | hidden-instruction test | छिपे निर्देश वाला परीक्षण | लपवलेल्या सूचनेची चाचणी |
| `upload.sampleOwner.other` | synthetic sample | सिंथेटिक नमूना | सिंथेटिक नमुना |
| `upload.pin` | Officer PIN (only for your own synthetic files) | अधिकारी PIN (केवल आपकी अपनी सिंथेटिक फ़ाइलों के लिए) | अधिकारी PIN (फक्त तुमच्या स्वतःच्या सिंथेटिक फाइल्ससाठी) |
| `upload.publicOnly` | This public demo accepts the sample documents only. | यह सार्वजनिक डेमो केवल नमूना दस्तावेज़ स्वीकार करता है। | हा सार्वजनिक डेमो फक्त नमुना कागदपत्रे स्वीकारतो. |
| `upload.havePin` | I have the officer PIN | मेरे पास अधिकारी PIN है | माझ्याकडे अधिकारी PIN आहे |
| `upload.submit` | Upload and read | अपलोड करें और पढ़ें | अपलोड करा आणि वाचा |
| `upload.busy` | Reading the document… | दस्तावेज़ पढ़ा जा रहा है… | कागदपत्र वाचले जात आहे… |
| `upload.busyHint` | Live extraction can take a few seconds, longer if the model is busy. | लाइव पठन में कुछ सेकंड लग सकते हैं, मॉडल व्यस्त होने पर अधिक। | थेट वाचनाला काही सेकंद लागू शकतात, मॉडेल व्यस्त असल्यास जास्त. |
| `upload.refused` | Upload refused | अपलोड अस्वीकार किया गया | अपलोड नाकारले |
| `upload.chooseFirst` | Choose an image file first, or pick a sample document. | पहले कोई छवि फ़ाइल चुनें, या नमूना दस्तावेज़ चुनें। | आधी प्रतिमेची फाइल निवडा, किंवा नमुना कागदपत्र निवडा. |
| `upload.sampleFailed` | Could not load that sample document. Try again. | वह नमूना दस्तावेज़ लोड नहीं हो सका। दोबारा प्रयास करें। | ते नमुना कागदपत्र लोड होऊ शकले नाही. पुन्हा प्रयत्न करा. |
| `upload.err.type` | Only PNG or JPG images are accepted. PDF, GIF, WEBP and other files are not supported. | केवल PNG या JPG छवियाँ स्वीकार की जाती हैं। PDF, GIF, WEBP और अन्य फ़ाइलें समर्थित नहीं हैं। | फक्त PNG किंवा JPG प्रतिमा स्वीकारल्या जातात. PDF, GIF, WEBP आणि इतर फाइल्स समर्थित नाहीत. |
| `upload.err.size` | The file is larger than {mb} MB. Upload a PNG or JPG image under {mb} MB. | फ़ाइल {mb} MB से बड़ी है। {mb} MB से छोटी PNG या JPG छवि अपलोड करें। | फाइल {mb} MB पेक्षा मोठी आहे. {mb} MB पेक्षा लहान PNG किंवा JPG प्रतिमा अपलोड करा. |
| `upload.err.empty` | The file is empty. Choose a PNG or JPG image of the document. | फ़ाइल खाली है। दस्तावेज़ की PNG या JPG छवि चुनें। | फाइल रिकामी आहे. कागदपत्राची PNG किंवा JPG प्रतिमा निवडा. |
| `upload.step3` | Upload and read the document | दस्तावेज़ अपलोड करें और पढ़वाएँ | कागदपत्र अपलोड करा आणि वाचू द्या |
| `upload.submitHint` | It will be saved as: {doc}. | यह इस रूप में सहेजा जाएगा: {doc}। | हे या स्वरूपात जतन होईल: {doc}. |
| `upload.sampleBox` | Demo sample documents | डेमो नमूना दस्तावेज़ | डेमो नमुना कागदपत्रे |
| `upload.sampleBoxBody` | No synthetic document of your own? Pick a sample. It fills in the file and the document type. | आपके पास अपना सिंथेटिक दस्तावेज़ नहीं है? कोई नमूना चुनें। यह फ़ाइल और दस्तावेज़ का प्रकार भर देता है। | तुमचे स्वतःचे सिंथेटिक कागदपत्र नाही? एखादा नमुना निवडा. तो फाइल आणि कागदपत्राचा प्रकार भरतो. |
| `upload.working` | Processing your document | आपका दस्तावेज़ संसाधित हो रहा है | तुमच्या कागदपत्रावर प्रक्रिया सुरू आहे |
| `upload.stage.1` | Sending the image to the server | छवि सर्वर पर भेजी जा रही है | प्रतिमा सर्व्हरवर पाठवली जात आहे |
| `upload.stage.2` | Measuring image quality and reading the fields | छवि की गुणवत्ता मापी जा रही है और फ़ील्ड पढ़ी जा रही हैं | प्रतिमेची गुणवत्ता मोजली जात आहे आणि क्षेत्रे वाचली जात आहेत |
| `upload.stage.3` | Checking each field and comparing it with your other documents | हर फ़ील्ड की जाँच और आपके अन्य दस्तावेज़ों से तुलना | प्रत्येक क्षेत्राची तपासणी आणि तुमच्या इतर कागदपत्रांशी तुलना |
| `upload.next.title` | What happens after you upload | अपलोड के बाद क्या होता है | अपलोड केल्यानंतर काय होते |
| `upload.next.1` | The image quality (sharpness and contrast) is measured. No AI is used for this. | छवि की गुणवत्ता (स्पष्टता और कंट्रास्ट) मापी जाती है। इसके लिए AI का उपयोग नहीं होता। | प्रतिमेची गुणवत्ता (स्पष्टता आणि कॉन्ट्रास्ट) मोजली जाते. यासाठी AI वापरले जात नाही. |
| `upload.next.2` | The fields are read into a fixed form. An unreadable field is left empty, never guessed. | फ़ील्ड एक निर्धारित प्रारूप में पढ़ी जाती हैं। न पढ़ी जा सकने वाली फ़ील्ड खाली छोड़ी जाती है, अनुमान से नहीं भरी जाती। | क्षेत्रे एका ठरलेल्या नमुन्यात वाचली जातात. न वाचता येणारे क्षेत्र रिकामे ठेवले जाते, अंदाजाने भरले जात नाही. |
| `upload.next.3` | Each field either passes VerifyOnce's checks or is flagged, with the reason. | हर फ़ील्ड या तो VerifyOnce की जाँच में सही पाई जाती है या कारण सहित चिह्नित की जाती है। | प्रत्येक क्षेत्र एकतर VerifyOnce च्या तपासणीत योग्य ठरते किंवा कारणासह चिन्हांकित केले जाते. |
| `upload.next.4` | Checked documents are reused for every scheme. You upload each one only once. | जाँचे गए दस्तावेज़ हर योजना के लिए दोबारा उपयोग होते हैं। आप हर दस्तावेज़ केवल एक बार अपलोड करते हैं। | तपासलेली कागदपत्रे प्रत्येक योजनेसाठी पुन्हा वापरली जातात. तुम्ही प्रत्येक कागदपत्र फक्त एकदाच अपलोड करता. |
| `upload.accepted` | Accepted files | स्वीकार्य फ़ाइलें | स्वीकारल्या जाणाऱ्या फाइल |
| `upload.accepted.not` | PDF, GIF, WEBP and other formats are not accepted. | PDF, GIF, WEBP और अन्य प्रारूप स्वीकार नहीं किए जाते। | PDF, GIF, WEBP आणि इतर स्वरूपे स्वीकारली जात नाहीत. |
| `upload.accepted.synthetic` | Synthetic documents only. Never upload real ones. | केवल सिंथेटिक दस्तावेज़। वास्तविक दस्तावेज़ कभी अपलोड न करें। | फक्त सिंथेटिक कागदपत्रे. खरी कागदपत्रे कधीही अपलोड करू नका. |
| `upload.noDocsTitle` | No documents on file yet | अभी कोई दस्तावेज़ उपलब्ध नहीं | अद्याप कोणतेही कागदपत्र उपलब्ध नाही |
| `upload.original` | Original image | मूल छवि | मूळ प्रतिमा |
| `upload.originalAlt` | Original image of the {doc} | {doc} की मूल छवि | {doc} ची मूळ प्रतिमा |
| `upload.originalOpen` | Open the original image at full size | मूल छवि पूरे आकार में खोलें | मूळ प्रतिमा पूर्ण आकारात उघडा |
| `upload.privateTitle` | This profile is private | यह प्रोफ़ाइल निजी है | हे प्रोफाइल खासगी आहे |
| `upload.privateNote` | Only this browser can open it, with a key kept here. Use this browser to come back to it. Officers can see it when they review your applications. | केवल यही ब्राउज़र इसे खोल सकता है, यहाँ रखी कुंजी से। इस पर लौटने के लिए यही ब्राउज़र इस्तेमाल करें। आपके आवेदनों की समीक्षा करते समय अधिकारी इसे देख सकते हैं। | फक्त हाच ब्राउझर ते उघडू शकतो, येथे ठेवलेल्या किल्लीने. त्यावर परत येण्यासाठी हाच ब्राउझर वापरा. तुमच्या अर्जांची छाननी करताना अधिकारी ते पाहू शकतात. |

## Upload result

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `outcome.title` | Result: {doc}, {file} | परिणाम: {doc}, {file} | निकाल: {doc}, {file} |
| `outcome.verified` | Every field was read and passed the checks. | हर फ़ील्ड पढ़ी गई और जाँच में सही पाई गई। | प्रत्येक क्षेत्र वाचले गेले आणि तपासणीत योग्य ठरले. |
| `outcome.flagged` | Some fields are flagged. An officer will check them. The reasons are listed below. | कुछ फ़ील्ड चिह्नित हैं। एक अधिकारी उनकी जाँच करेगा। कारण नीचे दिए गए हैं। | काही क्षेत्रे चिन्हांकित आहेत. अधिकारी त्यांची तपासणी करतील. कारणे खाली दिली आहेत. |
| `outcome.failed` | The document could not be read, so every field goes to an officer. | दस्तावेज़ पढ़ा नहीं जा सका, इसलिए हर फ़ील्ड अधिकारी के पास जाएगा। | कागदपत्र वाचता आले नाही, म्हणून प्रत्येक क्षेत्र अधिकाऱ्याकडे जाईल. |
| `outcome.extraction` | Extraction: | पठन: | वाचन: |
| `outcome.calls` | provider {provider} · {n} model calls now | प्रदाता {provider} · अभी {n} मॉडल कॉल | प्रदाता {provider} · आत्ता {n} मॉडेल कॉल |
| `outcome.callsOne` | provider {provider} · 1 model call now | प्रदाता {provider} · अभी 1 मॉडल कॉल | प्रदाता {provider} · आत्ता 1 मॉडेल कॉल |
| `outcome.live` | {model} read this image just now. | {model} ने यह छवि अभी पढ़ी। | {model} या मॉडेलने ही प्रतिमा आत्ताच वाचली. |
| `outcome.cache` | Read by {model} in an earlier real run and replayed from the cache. No model ran just now. | {model} ने इसे पहले के एक वास्तविक रन में पढ़ा था और परिणाम कैश से दोबारा दिखाया गया। अभी कोई मॉडल नहीं चला। | {model} या मॉडेलने आधीच्या एका प्रत्यक्ष रनमध्ये वाचले होते आणि निकाल कॅशमधून पुन्हा दाखवला. आत्ता कोणतेही मॉडेल चालले नाही. |
| `outcome.source` | Source: {source}. | स्रोत: {source}। | स्रोत: {source}. |
| `outcome.caption` | Fields read from this upload | इस अपलोड से पढ़े गए फ़ील्ड | या अपलोडमधून वाचलेली क्षेत्रे |
| `outcome.changed` | This upload changed an earlier fact: {field} is now {status} ({reasons}). | इस अपलोड से पहले का एक तथ्य बदला: {field} अब {status} है ({reasons})। | या अपलोडमुळे आधीची एक माहिती बदलली: {field} आता {status} आहे ({reasons}). |
| `outcome.checksPassed` | checks passed | सभी जाँचें पूरी | सर्व तपासण्या पूर्ण |
| `outcome.summary` | Summary of the fields read | पढ़ी गई फ़ील्ड का सारांश | वाचलेल्या क्षेत्रांचा सारांश |
| `outcome.count.verified` | Checked: {n} | जाँचे गए: {n} | तपासलेली: {n} |
| `outcome.count.flagged` | Flagged: {n} | चिह्नित: {n} | चिन्हांकित: {n} |
| `outcome.count.unreadable` | Unreadable: {n} | पढ़ी नहीं जा सकीं: {n} | न वाचता आलेली: {n} |
| `outcome.toApply` | Apply for schemes | योजनाओं के लिए आवेदन करें | योजनांसाठी अर्ज करा |
| `outcome.another` | Upload another document | एक और दस्तावेज़ अपलोड करें | आणखी एक कागदपत्र अपलोड करा |

## Apply for schemes

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `apply.title` | Apply for schemes | योजनाओं के लिए आवेदन करें | योजनांसाठी अर्ज करा |
| `apply.lead` | Each scheme checks your documents on file against its published rules. No new upload is needed. | हर योजना आपके उपलब्ध दस्तावेज़ों को अपने प्रकाशित नियमों पर जाँचती है। नया अपलोड आवश्यक नहीं है। | प्रत्येक योजना तुमची उपलब्ध कागदपत्रे तिच्या प्रकाशित नियमांनुसार तपासते. नवीन अपलोडची गरज नाही. |
| `apply.panel` | Schemes open for application | आवेदन के लिए खुली योजनाएँ | अर्जासाठी खुल्या योजना |
| `apply.loading` | Loading schemes… | योजनाएँ लोड हो रही हैं… | योजना लोड होत आहेत… |
| `apply.noDocs` | No documents on file yet. Applying without them sends the case to an officer. | अभी कोई दस्तावेज़ उपलब्ध नहीं है। उनके बिना आवेदन करने पर मामला अधिकारी के पास जाएगा। | अद्याप कोणतेही कागदपत्र उपलब्ध नाही. त्यांच्याशिवाय अर्ज केल्यास प्रकरण अधिकाऱ्याकडे जाईल. |
| `apply.caption` | Schemes, your current status, and the apply action | योजनाएँ, आपकी वर्तमान स्थिति और आवेदन का विकल्प | योजना, तुमची सद्यःस्थिती आणि अर्जाचा पर्याय |
| `apply.col.status` | Your status | आपकी स्थिति | तुमची स्थिती |
| `apply.notApplied` | Not applied | आवेदन नहीं किया | अर्ज केलेला नाही |
| `apply.apply` | Apply | आवेदन करें | अर्ज करा |
| `apply.again` | Apply again | दोबारा आवेदन करें | पुन्हा अर्ज करा |
| `apply.applyFor` | Apply for {scheme} | {scheme} के लिए आवेदन करें | {scheme} या योजनेसाठी अर्ज करा |
| `apply.applyAgainFor` | Apply again for {scheme} | {scheme} के लिए दोबारा आवेदन करें | {scheme} या योजनेसाठी पुन्हा अर्ज करा |
| `apply.applying` | Applying… | आवेदन किया जा रहा है… | अर्ज केला जात आहे… |
| `apply.lockedReview` | An officer is reviewing this application. | एक अधिकारी इस आवेदन की समीक्षा कर रहा है। | अधिकारी या अर्जाची छाननी करत आहेत. |
| `apply.lockedDecided` | An officer has decided this application. | इस आवेदन पर अधिकारी निर्णय ले चुका है। | अधिकाऱ्याने या अर्जावर निर्णय घेतला आहे. |
| `apply.failed` | Could not apply | आवेदन नहीं हो सका | अर्ज होऊ शकला नाही |
| `apply.result` | Result: {scheme} | परिणाम: {scheme} | निकाल: {scheme} |
| `apply.earlier` | Earlier in this visit | इस विज़िट में पहले | या भेटीत आधी |
| `apply.panelHint` | Every scheme uses the documents already on file. | हर योजना पहले से उपलब्ध दस्तावेज़ों का उपयोग करती है। | प्रत्येक योजना आधीपासून उपलब्ध कागदपत्रे वापरते. |
| `apply.reuseTitle` | Your checked documents are reused | आपके जाँचे गए दस्तावेज़ों का दोबारा उपयोग होता है | तुमची तपासलेली कागदपत्रे पुन्हा वापरली जातात |
| `apply.reuseBody` | Every application below uses the documents already on file. You do not upload them again. | नीचे दिया हर आवेदन पहले से उपलब्ध दस्तावेज़ों का उपयोग करता है। आपको उन्हें दोबारा अपलोड नहीं करना पड़ता। | खालील प्रत्येक अर्ज आधीपासून उपलब्ध कागदपत्रे वापरतो. तुम्हाला ती पुन्हा अपलोड करावी लागत नाहीत. |
| `apply.checks` | What is checked | किसकी जाँच होती है | काय तपासले जाते |
| `apply.identity` | Checked identity: {fields} | जाँची गई पहचान: {fields} | तपासलेली ओळख: {fields} |
| `apply.op.gte` | {field}: at least {value} | {field}: कम से कम {value} | {field}: किमान {value} |
| `apply.op.lte` | {field}: at most {value} | {field}: अधिकतम {value} | {field}: कमाल {value} |
| `apply.op.eq` | {field}: {value} | {field}: {value} होना चाहिए | {field}: {value} असणे आवश्यक |
| `apply.op.in` | {field}: one of {value} | {field}: इनमें से एक: {value} | {field}: यापैकी एक: {value} |
| `apply.op.exists` | {field}: must be on file | {field}: उपलब्ध होना चाहिए | {field}: उपलब्ध असणे आवश्यक |
| `apply.op.other` | {field}: {op} {value} | {field}: {op} {value} (नियम) | {field}: {op} {value} (नियम) |
| `apply.next.title` | What happens next | आगे क्या होगा | पुढे काय होईल |
| `apply.next.approve` | Nothing more is needed for this application. You can follow it under <track>Track your applications</track>. | इस आवेदन के लिए और कुछ आवश्यक नहीं है। आप इसे <track>अपने आवेदनों की स्थिति देखें</track> में देख सकते हैं। | या अर्जासाठी आणखी काहीही आवश्यक नाही. तुम्ही तो <track>तुमच्या अर्जांची स्थिती पहा</track> येथे पाहू शकता. |
| `apply.next.reject` | This application does not meet the published rules. You can apply for other schemes with the same documents, without uploading again. | यह आवेदन प्रकाशित नियमों को पूरा नहीं करता। आप दोबारा अपलोड किए बिना, उन्हीं दस्तावेज़ों से अन्य योजनाओं के लिए आवेदन कर सकते हैं। | हा अर्ज प्रकाशित नियमांची पूर्तता करत नाही. तुम्ही पुन्हा अपलोड न करता, त्याच कागदपत्रांसह इतर योजनांसाठी अर्ज करू शकता. |
| `apply.next.needs_human_review` | An officer will check the flagged evidence and record a decision. No action is needed from you now. Follow it under <track>Track your applications</track>. | एक अधिकारी चिह्नित साक्ष्य की जाँच करेगा और निर्णय दर्ज करेगा। अभी आपको कुछ करने की आवश्यकता नहीं है। इसे <track>अपने आवेदनों की स्थिति देखें</track> में देखें। | अधिकारी चिन्हांकित पुरावे तपासतील आणि निर्णय नोंदवतील. आत्ता तुम्हाला काहीही करण्याची गरज नाही. तो <track>तुमच्या अर्जांची स्थिती पहा</track> येथे पहा. |

## Track your applications

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `track.title` | Track your applications | अपने आवेदनों की स्थिति देखें | तुमच्या अर्जांची स्थिती पहा |
| `track.lead` | The status of each application, with the full decision record and history. | हर आवेदन की स्थिति, पूरे निर्णय रिकॉर्ड और इतिहास के साथ। | प्रत्येक अर्जाची स्थिती, निर्णयाची संपूर्ण नोंद आणि इतिहासासह. |
| `track.panel` | Your applications | आपके आवेदन | तुमचे अर्ज |
| `track.loading` | Loading applications… | आवेदन लोड हो रहे हैं… | अर्ज लोड होत आहेत… |
| `track.none` | No applications yet. <apply>Apply for a scheme</apply>. | अभी कोई आवेदन नहीं। <apply>किसी योजना के लिए आवेदन करें</apply>। | अद्याप कोणताही अर्ज नाही. <apply>एखाद्या योजनेसाठी अर्ज करा</apply>. |
| `track.caption` | Applications for this profile | इस प्रोफ़ाइल के आवेदन | या प्रोफाइलचे अर्ज |
| `track.col.application` | Application | आवेदन | अर्ज |
| `track.col.status` | Status | स्थिति | स्थिती |
| `track.col.decision` | Decision | निर्णय | निर्णय |
| `track.col.updated` | Last updated | अंतिम अद्यतन | शेवटचा बदल |
| `track.record` | Application #{id}: {scheme}. Decision record and history | आवेदन #{id}: {scheme}। निर्णय रिकॉर्ड और इतिहास | अर्ज #{id}: {scheme}. निर्णयाची नोंद आणि इतिहास |
| `track.history` | History | इतिहास | इतिहास |
| `track.loadingHistory` | Loading the history… | इतिहास लोड हो रहा है… | इतिहास लोड होत आहे… |
| `track.noneTitle` | No applications yet | अभी कोई आवेदन नहीं | अद्याप कोणताही अर्ज नाही |
| `track.appNo` | Application no. {id} | आवेदन सं. {id} | अर्ज क्र. {id} |
| `track.progress` | Progress of application no. {id} | आवेदन सं. {id} की प्रगति | अर्ज क्र. {id} ची प्रगती |
| `track.step.submitted` | Submitted | जमा किया गया | सादर केला |
| `track.step.rules` | Checked against the rules | नियमों से जाँचा गया | नियमांनुसार तपासला |
| `track.step.officer` | Officer review | अधिकारी समीक्षा | अधिकाऱ्याकडून छाननी |
| `track.step.decision` | Decision | निर्णय | निर्णय |
| `track.decidedBy` | Decided by | निर्णयकर्ता | निर्णय घेणारे |
| `track.pendingOfficer` | Waiting for an officer | अधिकारी की प्रतीक्षा | अधिकाऱ्याच्या प्रतीक्षेत |
| `track.whyWaiting` | Why an officer is checking this application | एक अधिकारी इस आवेदन की जाँच क्यों कर रहा है | अधिकारी हा अर्ज का तपासत आहेत |
| `track.youNeed` | What you need to do | आपको क्या करना है | तुम्हाला काय करायचे आहे |
| `track.need.approve` | Nothing. This application is approved. | कुछ नहीं। यह आवेदन स्वीकृत है। | काहीही नाही. हा अर्ज मंजूर आहे. |
| `track.need.reject` | Nothing for this application. You can <apply>apply for other schemes</apply> with the same documents. | इस आवेदन के लिए कुछ नहीं। आप उन्हीं दस्तावेज़ों से <apply>अन्य योजनाओं के लिए आवेदन</apply> कर सकते हैं। | या अर्जासाठी काहीही नाही. तुम्ही त्याच कागदपत्रांसह <apply>इतर योजनांसाठी अर्ज</apply> करू शकता. |
| `track.need.needs_human_review` | Nothing for now. An officer will check the evidence and record a decision. You do not need to upload your documents again. | अभी कुछ नहीं। एक अधिकारी साक्ष्य की जाँच करेगा और निर्णय दर्ज करेगा। आपको अपने दस्तावेज़ दोबारा अपलोड करने की आवश्यकता नहीं है। | आत्ता काहीही नाही. अधिकारी पुरावे तपासतील आणि निर्णय नोंदवतील. तुम्हाला तुमची कागदपत्रे पुन्हा अपलोड करण्याची गरज नाही. |

## How it works

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `how.title` | How it works | यह कैसे काम करता है | हे कसे काम करते |
| `how.lead` | The model reads documents. Measurements, validators and versioned rules decide. Officers decide whatever is uncertain. | मॉडल दस्तावेज़ पढ़ता है। निर्णय माप, जाँच नियम और संस्करणबद्ध नियमावली से होते हैं। जो कुछ अनिश्चित है, उसका निर्णय अधिकारी करते हैं। | मॉडेल कागदपत्रे वाचते. निर्णय मोजमाप, तपासणी नियम आणि आवृत्तीबद्ध नियमांवरून होतात. जे अनिश्चित आहे त्याचा निर्णय अधिकारी घेतात. |
| `how.architecture` | Architecture | संरचना | रचना |
| `how.oneProcess` | One FastAPI process serves this portal and the API under /api, backed by SQLite. | एक FastAPI प्रक्रिया यह पोर्टल और /api के अंतर्गत API, दोनों चलाती है, और डेटा SQLite में रहता है। | एकच FastAPI प्रक्रिया हे पोर्टल आणि /api अंतर्गत API दोन्ही चालवते, आणि माहिती SQLite मध्ये साठवली जाते. |
| `how.stage.1.tag` | Citizen | नागरिक | नागरिक |
| `how.stage.1.title` | Upload | अपलोड | अपलोड |
| `how.stage.1.body` | The citizen uploads a PNG or JPG (max 3 MB) once. | नागरिक एक बार PNG या JPG (अधिकतम 3 MB) अपलोड करता है। | नागरिक एकदाच PNG किंवा JPG (कमाल 3 MB) अपलोड करतात. |
| `how.stage.2.tag` | Measured | माप | मोजमाप |
| `how.stage.2.title` | Image-quality gate | छवि गुणवत्ता जाँच | प्रतिमा गुणवत्ता तपासणी |
| `how.stage.2.body` | Sharpness and contrast measured from pixels. No AI. | स्पष्टता और कंट्रास्ट पिक्सेल से मापे जाते हैं। कोई AI नहीं। | स्पष्टता आणि कॉन्ट्रास्ट पिक्सेलवरून मोजले जातात. कोणतेही AI नाही. |
| `how.stage.3.tag` | Model | मॉडल | मॉडेल |
| `how.stage.3.title` | Extraction | पठन | वाचन |
| `how.stage.3.body` | The model reads fields into a fixed form. Known demo files replay a cached real run. | मॉडल फ़ील्ड को एक निर्धारित प्रारूप में पढ़ता है। ज्ञात डेमो फ़ाइलों के लिए पहले के वास्तविक रन का कैश दोबारा दिखाया जाता है। | मॉडेल क्षेत्रे एका ठरलेल्या नमुन्यात वाचते. ओळखीच्या डेमो फाइल्ससाठी आधीच्या प्रत्यक्ष रनचा कॅश पुन्हा दाखवला जातो. |
| `how.stage.4.tag` | Rules | नियम | नियम |
| `how.stage.4.title` | Checks | जाँच | तपासणी |
| `how.stage.4.body` | Validators, the confidence cutoff and cross-document comparison. | जाँच नियम, विश्वास स्तर की सीमा और दस्तावेज़ों का आपसी मिलान। | तपासणी नियम, विश्वास पातळीची मर्यादा आणि कागदपत्रांची परस्पर तुलना. |
| `how.stage.5.tag` | Record | रिकॉर्ड | नोंद |
| `how.stage.5.title` | Checked facts | जाँचे गए तथ्य | तपासलेली माहिती |
| `how.stage.5.body` | Stored once with their source, then reused by every scheme. | स्रोत सहित एक बार संग्रहीत, फिर हर योजना में दोबारा उपयोग। | स्रोतासह एकदाच साठवली जाते, नंतर प्रत्येक योजनेसाठी पुन्हा वापरली जाते. |
| `how.rules.title` | 6. Deterministic rules | 6. निर्धारित नियम | 6. निश्चित नियम |
| `how.rules.body` | Each scheme is a versioned YAML ruleset. Precedence: needs review, then reject, then approve. | हर योजना एक संस्करणबद्ध YAML नियमावली है। प्राथमिकता: पहले समीक्षा, फिर अस्वीकृति, फिर स्वीकृति। | प्रत्येक योजना ही आवृत्तीबद्ध YAML नियमावली आहे. प्राधान्यक्रम: आधी छाननी, नंतर नामंजुरी, नंतर मंजुरी. |
| `how.auto.title` | Clear evidence: decided automatically | स्पष्ट प्रमाण: स्वचालित निर्णय | स्पष्ट पुरावा: स्वयंचलित निर्णय |
| `how.auto.body` | Approved or not eligible, with every rule, value and source document shown. “You may qualify for” suggests other schemes. | स्वीकृत या पात्र नहीं, हर नियम, मान और स्रोत दस्तावेज़ के साथ। “आप इनके लिए पात्र हो सकते हैं” अन्य योजनाएँ सुझाता है। | मंजूर किंवा पात्र नाही, प्रत्येक नियम, मूल्य आणि स्रोत कागदपत्रासह. “तुम्ही यांसाठी पात्र असू शकता” इतर योजना सुचवते. |
| `how.review.title` | Uncertain evidence: officer review | अनिश्चित प्रमाण: अधिकारी समीक्षा | अनिश्चित पुरावा: अधिकारी छाननी |
| `how.review.body` | Conflicts, blurry scans or low confidence. The officer resolves evidence and approves, rejects or overrides, always with a typed reason. | विरोधाभास, धुंधले स्कैन या कम विश्वास स्तर। अधिकारी प्रमाण का निपटारा करता है और हमेशा लिखित कारण के साथ स्वीकृति, अस्वीकृति या नियमों का ओवरराइड दर्ज करता है। | विसंगती, धूसर स्कॅन किंवा कमी विश्वास पातळी. अधिकारी पुराव्याचा निपटारा करतात आणि नेहमी लेखी कारणासह मंजुरी, नामंजुरी किंवा नियम बाजूला ठेवून निर्णय नोंदवतात. |
| `how.append` | <b>Append-only record:</b> decisions are never edited, only superseded, and every step is an audit event with actor and time. | <b>केवल जोड़ने योग्य रिकॉर्ड:</b> निर्णय कभी संपादित नहीं होते, केवल नए निर्णय से प्रतिस्थापित होते हैं, और हर चरण कर्ता और समय के साथ ऑडिट प्रविष्टि के रूप में दर्ज होता है। | <b>फक्त भर घालता येणारी नोंद:</b> निर्णय कधीही संपादित होत नाहीत, फक्त नव्या निर्णयाने बदलले जातात, आणि प्रत्येक टप्पा कर्ता आणि वेळेसह लेखापरीक्षण नोंद म्हणून नोंदवला जातो. |
| `how.caption` | Pipeline: upload, image-quality gate, extraction, checks, checked facts, deterministic rules, then either an automatic decision or officer review, all recorded in an append-only audit log. | प्रक्रिया: अपलोड, छवि गुणवत्ता जाँच, पठन, जाँच, जाँचे गए तथ्य, निर्धारित नियम, फिर स्वचालित निर्णय या अधिकारी समीक्षा, सब कुछ केवल जोड़ने योग्य ऑडिट लॉग में दर्ज। | प्रक्रिया: अपलोड, प्रतिमा गुणवत्ता तपासणी, वाचन, तपासणी, तपासलेली माहिती, निश्चित नियम, नंतर स्वयंचलित निर्णय किंवा अधिकारी छाननी, सर्व काही फक्त भर घालता येणाऱ्या लेखापरीक्षण नोंदीत. |
| `how.sources` | Where each fact comes from | हर तथ्य कहाँ से आता है | प्रत्येक माहिती कुठून येते |
| `how.sourcesCaption` | Source labels shown next to every fact | हर तथ्य के साथ दिखाए जाने वाले स्रोत लेबल | प्रत्येक माहितीसोबत दाखवली जाणारी स्रोत लेबले |
| `how.col.label` | Label | लेबल | लेबल |
| `how.col.meaning` | What it means | अर्थ | अर्थ |
| `how.source.live` | The model read this image at upload time. | मॉडल ने यह छवि अपलोड के समय पढ़ी। | मॉडेलने ही प्रतिमा अपलोडच्या वेळी वाचली. |
| `how.source.cache` | The model read this exact file in an earlier real run. The stored reply was replayed; no model ran now. | मॉडल ने यही फ़ाइल पहले के एक वास्तविक रन में पढ़ी थी। संग्रहीत उत्तर दोबारा दिखाया गया; अभी कोई मॉडल नहीं चला। | मॉडेलने हीच फाइल आधीच्या एका प्रत्यक्ष रनमध्ये वाचली होती. साठवलेले उत्तर पुन्हा दाखवले; आत्ता कोणतेही मॉडेल चालले नाही. |
| `how.source.seed` | Values loaded from the seed fixtures. No model ran. | मान सीड डेटा से लोड किए गए। कोई मॉडल नहीं चला। | मूल्ये सीड डेटामधून लोड केली. कोणतेही मॉडेल चालले नाही. |
| `how.limitations` | Limitations and responsible use | सीमाएँ और ज़िम्मेदार उपयोग | मर्यादा आणि जबाबदार वापर |
| `how.now` | Right now: extraction by {provider} · {model}, mode {mode}, confidence cutoff {cutoff}. | वर्तमान में: पठन {provider} · {model} द्वारा, मोड {mode}, विश्वास सीमा {cutoff}। | सध्या: वाचन {provider} · {model} द्वारे, पद्धत {mode}, विश्वास मर्यादा {cutoff}. |

## Limitations and responsible use

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `limit.1.title` | Synthetic data only. | केवल सिंथेटिक डेटा। | फक्त सिंथेटिक डेटा. |
| `limit.1.body` | Every person, document and scheme here is fictional. Never upload real personal data or real identity documents. | यहाँ हर व्यक्ति, दस्तावेज़ और योजना काल्पनिक है। वास्तविक व्यक्तिगत डेटा या वास्तविक पहचान दस्तावेज़ कभी अपलोड न करें। | येथील प्रत्येक व्यक्ती, कागदपत्र आणि योजना काल्पनिक आहे. खरी वैयक्तिक माहिती किंवा खरी ओळखपत्रे कधीही अपलोड करू नका. |
| `limit.2.title` | Human review for uncertain cases. | अनिश्चित मामलों की मानवीय समीक्षा। | अनिश्चित प्रकरणांची मानवी छाननी. |
| `limit.2.body` | Missing, unreadable, low-confidence, blurry or conflicting evidence always goes to an officer. The system never rejects on evidence it does not trust. | अनुपलब्ध, अपठनीय, कम विश्वास स्तर वाले, धुंधले या परस्पर विरोधी प्रमाण हमेशा अधिकारी के पास जाते हैं। जिस प्रमाण पर भरोसा न हो, उसके आधार पर सिस्टम कभी अस्वीकार नहीं करता। | उपलब्ध नसलेला, न वाचता येणारा, कमी विश्वास पातळीचा, धूसर किंवा परस्परविरोधी पुरावा नेहमी अधिकाऱ्याकडे जातो. ज्या पुराव्यावर विश्वास ठेवता येत नाही त्याच्या आधारे प्रणाली कधीही नामंजूर करत नाही. |
| `limit.3.title` | Deterministic rules decide eligibility. | पात्रता का निर्णय निर्धारित नियम करते हैं। | पात्रतेचा निर्णय निश्चित नियम घेतात. |
| `limit.3.body` | The model only reads fields from documents. Rules in YAML files decide every verdict, and the optional explanations never change one. | मॉडल केवल दस्तावेज़ों से फ़ील्ड पढ़ता है। हर निर्णय YAML फ़ाइलों के नियम करते हैं, और वैकल्पिक व्याख्याएँ कभी कोई निर्णय नहीं बदलतीं। | मॉडेल फक्त कागदपत्रांमधील क्षेत्रे वाचते. प्रत्येक निर्णय YAML फाइल्समधील नियम घेतात, आणि ऐच्छिक स्पष्टीकरणे कोणताही निर्णय बदलत नाहीत. |
| `limit.4.title` | Officer sign-off ends every review case. | हर समीक्षा मामला अधिकारी के निर्णय से बंद होता है। | प्रत्येक छाननी प्रकरण अधिकाऱ्याच्या निर्णयाने बंद होते. |
| `limit.4.body` | A case sent to review closes only with an officer's approve, reject or override, recorded with a typed reason in an append-only audit trail. | समीक्षा में गया मामला केवल अधिकारी की स्वीकृति, अस्वीकृति या ओवरराइड से बंद होता है, जो लिखित कारण के साथ केवल जोड़ने योग्य ऑडिट रिकॉर्ड में दर्ज होता है। | छाननीला गेलेले प्रकरण फक्त अधिकाऱ्याच्या मंजुरी, नामंजुरी किंवा नियम बाजूला ठेवून घेतलेल्या निर्णयाने बंद होते, जो लेखी कारणासह फक्त भर घालता येणाऱ्या लेखापरीक्षण नोंदीत नोंदवला जातो. |
| `limit.5.title` | Image-quality thresholds are tuned on synthetic images. | छवि गुणवत्ता की सीमाएँ सिंथेटिक छवियों पर तय की गई हैं। | प्रतिमा गुणवत्तेच्या मर्यादा सिंथेटिक प्रतिमांवर ठरवल्या आहेत. |
| `limit.5.body` | Real phone photos and scans may need the thresholds retuned. | वास्तविक फ़ोन फ़ोटो और स्कैन के लिए इन सीमाओं को दोबारा तय करना पड़ सकता है। | खऱ्या फोन फोटो आणि स्कॅनसाठी या मर्यादा पुन्हा ठरवाव्या लागू शकतात. |
| `limit.6.title` | Model confidence is not trusted on its own. | मॉडल के विश्वास स्तर पर अकेले भरोसा नहीं किया जाता। | मॉडेलच्या विश्वास पातळीवर एकट्याने विसंबून राहिले जात नाही. |
| `limit.6.body` | In testing, the model gave the same 0.8 to correct and incorrect readings of a blurry scan. Deterministic checks decide what is flagged. | परीक्षण में मॉडल ने एक धुंधले स्कैन की सही और गलत, दोनों रीडिंग को एक ही 0.8 दिया। क्या चिह्नित होगा, यह निर्धारित जाँचें तय करती हैं। | चाचणीत मॉडेलने एका धूसर स्कॅनच्या बरोबर आणि चुकीच्या, दोन्ही वाचनांना एकच 0.8 दिले. काय चिन्हांकित होईल ते निश्चित तपासण्या ठरवतात. |
| `limit.7.title` | A free-tier model's availability and limits can change. | निःशुल्क मॉडल की उपलब्धता और सीमाएँ बदल सकती हैं। | मोफत मॉडेलची उपलब्धता आणि मर्यादा बदलू शकतात. |
| `limit.7.body` | Models get overloaded (503), quotas run out (429), and models are retired. The app retries, then sends documents to review. Demo documents can be served from a cache of real runs. | मॉडल पर अधिक भार हो सकता है (503), कोटा समाप्त हो सकता है (429), और मॉडल बंद किए जा सकते हैं। ऐप दोबारा प्रयास करता है, फिर दस्तावेज़ समीक्षा में भेजता है। डेमो दस्तावेज़ वास्तविक रन के कैश से दिखाए जा सकते हैं। | मॉडेलवर जास्त भार येऊ शकतो (503), कोटा संपू शकतो (429), आणि मॉडेल बंद केली जाऊ शकतात. ॲप पुन्हा प्रयत्न करते, नंतर कागदपत्रे छाननीसाठी पाठवते. डेमो कागदपत्रे प्रत्यक्ष रनच्या कॅशमधून दाखवता येतात. |
| `limit.8.title` | Hidden instructions in documents. | दस्तावेज़ों में छिपे निर्देश। | कागदपत्रांमधील लपवलेल्या सूचना. |
| `limit.8.body` | The prompt ignores them and the schema refuses extra fields. A model that obeyed an instruction while keeping to the schema would not be caught by the schema alone. | प्रॉम्प्ट उन्हें अनदेखा करता है और स्कीमा अतिरिक्त फ़ील्ड अस्वीकार करता है। यदि कोई मॉडल स्कीमा के भीतर रहते हुए किसी निर्देश का पालन करे, तो केवल स्कीमा से वह पकड़ में नहीं आएगा। | प्रॉम्प्ट त्यांच्याकडे दुर्लक्ष करतो आणि स्कीमा अतिरिक्त क्षेत्रे नाकारतो. एखाद्या मॉडेलने स्कीमाच्या चौकटीत राहून एखाद्या सूचनेचे पालन केले, तर ते फक्त स्कीमामुळे पकडले जाणार नाही. |
| `limit.9.title` | No authentication. | कोई लॉगिन नहीं। | लॉगिन नाही. |
| `limit.9.body` | Officers sign in with their name and one shared officer PIN, so a sign-in proves someone is an officer, not which one. A real deployment needs an account for each officer. This is a demo, not a production system. | अधिकारी अपने नाम और एक साझा अधिकारी PIN से साइन इन करते हैं, इसलिए साइन-इन से यह साबित होता है कि कोई अधिकारी है, यह नहीं कि कौन। वास्तविक उपयोग के लिए हर अधिकारी का अपना खाता चाहिए। यह एक डेमो है, उत्पादन प्रणाली नहीं। | अधिकारी त्यांचे नाव आणि एक सामायिक अधिकारी PIN वापरून साइन इन करतात, त्यामुळे साइन-इनवरून कोणी अधिकारी आहे हे सिद्ध होते, कोणता अधिकारी हे नाही. प्रत्यक्ष वापरासाठी प्रत्येक अधिकाऱ्याचे स्वतंत्र खाते हवे. हा डेमो आहे, प्रत्यक्ष वापराची प्रणाली नाही. |

## Help and FAQs

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `help.title` | Help and FAQs | सहायता और सामान्य प्रश्न | मदत आणि वारंवार विचारले जाणारे प्रश्न |
| `help.lead` | How to use the portal, and what each label and status means. | पोर्टल का उपयोग कैसे करें, और हर लेबल और स्थिति का क्या अर्थ है। | पोर्टल कसे वापरावे, आणि प्रत्येक लेबल व स्थितीचा अर्थ काय आहे. |
| `help.start` | Getting started | शुरुआत कैसे करें | सुरुवात कशी करावी |
| `help.start.1` | Open <citizen>Citizen services</citizen> and choose a synthetic profile, or start a new one. | <citizen>नागरिक सेवाएँ</citizen> खोलें और कोई सिंथेटिक प्रोफ़ाइल चुनें, या नई प्रोफ़ाइल शुरू करें। | <citizen>नागरी सेवा</citizen> उघडा आणि एखादे सिंथेटिक प्रोफाइल निवडा, किंवा नवीन प्रोफाइल सुरू करा. |
| `help.start.2` | <upload>Upload documents</upload>: an identity card, an income certificate and a marksheet. You can use a sample document instead of your own file. | <upload>दस्तावेज़ अपलोड करें</upload>: पहचान पत्र, आय प्रमाण पत्र और अंकपत्र। अपनी फ़ाइल के स्थान पर नमूना दस्तावेज़ का उपयोग भी कर सकते हैं। | <upload>कागदपत्रे अपलोड करा</upload>: ओळखपत्र, उत्पन्नाचा दाखला आणि गुणपत्रिका. स्वतःच्या फाइलऐवजी नमुना कागदपत्रही वापरता येते. |
| `help.start.3` | <apply>Apply for schemes</apply>. Each result shows every rule, the value found, and the document it came from. | <apply>योजनाओं के लिए आवेदन करें</apply>। हर परिणाम में हर नियम, प्राप्त मान और उसका स्रोत दस्तावेज़ दिखाया जाता है। | <apply>योजनांसाठी अर्ज करा</apply>. प्रत्येक निकालात प्रत्येक नियम, आढळलेले मूल्य आणि ते ज्या कागदपत्रातून आले ते दाखवले जाते. |
| `help.start.4` | <track>Track your applications</track> to see each decision record and its history. | हर निर्णय रिकॉर्ड और उसका इतिहास देखने के लिए <track>अपने आवेदनों की स्थिति देखें</track>। | प्रत्येक निर्णयाची नोंद आणि तिचा इतिहास पाहण्यासाठी <track>तुमच्या अर्जांची स्थिती पहा</track>. |
| `help.files` | Which files can I upload? | कौन सी फ़ाइलें अपलोड की जा सकती हैं? | कोणत्या फाइल्स अपलोड करता येतात? |
| `help.files.body` | PNG or JPG images only, up to 3 MB. PDF, GIF, WEBP and other files are refused with a message. Never upload real documents: this portal is a demonstration with synthetic data only. | केवल PNG या JPG छवियाँ, अधिकतम 3 MB। PDF, GIF, WEBP और अन्य फ़ाइलें संदेश के साथ अस्वीकार की जाती हैं। वास्तविक दस्तावेज़ कभी अपलोड न करें: यह पोर्टल केवल सिंथेटिक डेटा वाला प्रदर्शन है। | फक्त PNG किंवा JPG प्रतिमा, कमाल 3 MB. PDF, GIF, WEBP आणि इतर फाइल्स संदेशासह नाकारल्या जातात. खरी कागदपत्रे कधीही अपलोड करू नका: हे पोर्टल फक्त सिंथेटिक डेटा असलेले प्रात्यक्षिक आहे. |
| `help.files.public` | On this public demo, only the sample documents can be uploaded unless you have the officer PIN. | इस सार्वजनिक डेमो पर, अधिकारी PIN के बिना केवल नमूना दस्तावेज़ अपलोड किए जा सकते हैं। | या सार्वजनिक डेमोवर, अधिकारी PIN शिवाय फक्त नमुना कागदपत्रे अपलोड करता येतात. |
| `help.labels` | What do the source labels mean? | स्रोत लेबल का क्या अर्थ है? | स्रोत लेबलांचा अर्थ काय? |
| `help.labels.live` | <b>live · model</b>: the model read the image at upload time. | <b>live · model</b>: मॉडल ने छवि अपलोड के समय पढ़ी। | <b>live · model</b>: मॉडेलने प्रतिमा अपलोडच्या वेळी वाचली. |
| `help.labels.cache` | <b>cache · model</b>: the model read this exact file in an earlier real run, and the stored reply was replayed. No model ran for this upload. | <b>cache · model</b>: मॉडल ने यही फ़ाइल पहले के एक वास्तविक रन में पढ़ी थी, और संग्रहीत उत्तर दोबारा दिखाया गया। इस अपलोड के लिए कोई मॉडल नहीं चला। | <b>cache · model</b>: मॉडेलने हीच फाइल आधीच्या एका प्रत्यक्ष रनमध्ये वाचली होती, आणि साठवलेले उत्तर पुन्हा दाखवले. या अपलोडसाठी कोणतेही मॉडेल चालले नाही. |
| `help.labels.seed` | <b>seed fixture · no model</b>: the values were loaded from the demo's seed data. No model ran. | <b>seed fixture · no model</b>: मान डेमो के सीड डेटा से लोड किए गए। कोई मॉडल नहीं चला। | <b>seed fixture · no model</b>: मूल्ये डेमोच्या सीड डेटामधून लोड केली. कोणतेही मॉडेल चालले नाही. |
| `help.officer` | Why was my application sent to an officer? | मेरा आवेदन अधिकारी के पास क्यों भेजा गया? | माझा अर्ज अधिकाऱ्याकडे का पाठवला? |
| `help.officer.body` | When evidence is missing, unreadable, blurry, below the confidence cutoff or different across documents, the rules do not guess. An officer checks the evidence and records a decision with a reason. You can follow it under <track>Track your applications</track>. | जब प्रमाण अनुपलब्ध, अपठनीय, धुंधला, विश्वास सीमा से कम या दस्तावेज़ों में अलग-अलग हो, तो नियम अनुमान नहीं लगाते। एक अधिकारी प्रमाण की जाँच करता है और कारण सहित निर्णय दर्ज करता है। आप इसे <track>अपने आवेदनों की स्थिति देखें</track> में देख सकते हैं। | पुरावा उपलब्ध नसेल, वाचता येत नसेल, धूसर असेल, विश्वास मर्यादेपेक्षा कमी असेल किंवा कागदपत्रांमध्ये वेगवेगळा असेल, तर नियम अंदाज बांधत नाहीत. अधिकारी पुराव्याची तपासणी करतात आणि कारणासह निर्णय नोंदवतात. तुम्ही तो <track>तुमच्या अर्जांची स्थिती पहा</track> येथे पाहू शकता. |
| `help.statuses` | What do the statuses mean? | स्थितियों का क्या अर्थ है? | स्थितींचा अर्थ काय? |
| `help.status.auto` | <b>Decided automatically</b>: every rule could be checked with evidence that passed the checks. | <b>स्वचालित रूप से निर्णीत</b>: हर नियम जाँच में सही पाए गए प्रमाण से जाँचा जा सका। | <b>स्वयंचलितपणे निर्णय</b>: प्रत्येक नियम तपासणीत योग्य ठरलेल्या पुराव्याने तपासता आला. |
| `help.status.awaiting` | <b>Awaiting officer decision</b>: the case is in the officer review queue. | <b>अधिकारी के निर्णय की प्रतीक्षा</b>: मामला अधिकारी समीक्षा कतार में है। | <b>अधिकाऱ्याच्या निर्णयाच्या प्रतीक्षेत</b>: प्रकरण अधिकारी छाननी रांगेत आहे. |
| `help.status.officer` | <b>Decided by officer</b>: an officer approved, rejected or overrode the rules, with a typed reason. | <b>अधिकारी द्वारा निर्णीत</b>: किसी अधिकारी ने लिखित कारण के साथ स्वीकृति, अस्वीकृति या नियमों का ओवरराइड दर्ज किया। | <b>अधिकाऱ्याने निर्णय घेतला</b>: अधिकाऱ्याने लेखी कारणासह मंजुरी, नामंजुरी किंवा नियम बाजूला ठेवून निर्णय नोंदवला. |
| `help.forOfficers` | For officers | अधिकारियों के लिए | अधिकाऱ्यांसाठी |
| `help.forOfficers.body` | Sign in on the <console>Officer console</console> with your name and the officer PIN. Your name is recorded on every action. Approve is blocked while flagged evidence is unresolved. The officer console is in English only. | <console>अधिकारी कंसोल</console> पर अपने नाम और अधिकारी PIN से साइन इन करें। हर कार्य पर आपका नाम दर्ज होता है। चिह्नित प्रमाण का निपटारा होने तक स्वीकृति रुकी रहती है। अधिकारी कंसोल केवल अंग्रेज़ी में है। | <console>अधिकारी कन्सोल</console> वर तुमचे नाव आणि अधिकारी PIN वापरून साइन इन करा. प्रत्येक कृतीवर तुमचे नाव नोंदवले जाते. चिन्हांकित पुराव्याचा निपटारा होईपर्यंत मंजुरी थांबवली जाते. अधिकारी कन्सोल फक्त इंग्रजीत आहे. |
| `help.language` | Which languages are available? | कौन सी भाषाएँ उपलब्ध हैं? | कोणत्या भाषा उपलब्ध आहेत? |
| `help.language.body` | English, Hindi and Marathi, chosen with the language selector at the top of every page. Translations are for the demonstration and the English text is the reference. The officer console and the history of each case are in English only. | अंग्रेज़ी, हिन्दी और मराठी, जिन्हें हर पृष्ठ के ऊपर भाषा चयन से चुना जा सकता है। अनुवाद प्रदर्शन के लिए हैं और अंग्रेज़ी पाठ ही प्रामाणिक संदर्भ है। अधिकारी कंसोल और हर मामले का इतिहास केवल अंग्रेज़ी में है। | इंग्रजी, हिंदी आणि मराठी, ज्या प्रत्येक पानाच्या वरील भाषा निवडीतून निवडता येतात. अनुवाद प्रात्यक्षिकासाठी आहेत आणि इंग्रजी मजकूर हाच अधिकृत संदर्भ आहे. अधिकारी कन्सोल आणि प्रत्येक प्रकरणाचा इतिहास फक्त इंग्रजीत आहे. |
| `help.more` | Still need help? | अब भी सहायता चाहिए? | अजून मदत हवी आहे? |
| `help.more.body` | See <contact>Contact</contact> (fictional) and the <a11y>accessibility statement</a11y>. | <contact>संपर्क</contact> (काल्पनिक) और <a11y>सुगम्यता विवरण</a11y> देखें। | <contact>संपर्क</contact> (काल्पनिक) आणि <a11y>सुलभता निवेदन</a11y> पहा. |

## Accessibility statement

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `a11y.title` | Accessibility statement | सुगम्यता विवरण | सुलभता निवेदन |
| `a11y.lead` | How the VerifyOnce Citizen Service Portal aims to be usable by everyone. | VerifyOnce नागरिक सेवा पोर्टल को सभी के लिए उपयोगी बनाने का प्रयास। | VerifyOnce नागरी सेवा पोर्टल सर्वांना वापरता यावे यासाठीचा प्रयत्न. |
| `a11y.aim` | Our aim | हमारा लक्ष्य | आमचे उद्दिष्ट |
| `a11y.aim.body` | This demonstration portal aims to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, and follows patterns from open government design systems. | यह प्रदर्शन पोर्टल वेब सामग्री सुगम्यता दिशानिर्देश (WCAG) 2.1 के स्तर AA को पूरा करने का लक्ष्य रखता है, और खुली सरकारी डिज़ाइन प्रणालियों के पैटर्न अपनाता है। | हे प्रात्यक्षिक पोर्टल वेब मजकूर सुलभता मार्गदर्शक तत्त्वे (WCAG) 2.1 च्या AA स्तराची पूर्तता करण्याचे उद्दिष्ट ठेवते, आणि खुल्या शासकीय डिझाइन प्रणालींच्या पद्धती वापरते. |
| `a11y.can` | What you can do | आप क्या कर सकते हैं | तुम्ही काय करू शकता |
| `a11y.can.1` | Change the text size with A-, A and A+ at the top of every page. | हर पृष्ठ के ऊपर A-, A और A+ से अक्षर का आकार बदलें। | प्रत्येक पानाच्या वर A-, A आणि A+ वापरून अक्षरांचा आकार बदला. |
| `a11y.can.2` | Switch on high contrast (white and yellow on black) at the top of every page. | हर पृष्ठ के ऊपर उच्च कंट्रास्ट (काले पर सफ़ेद और पीला) चालू करें। | प्रत्येक पानाच्या वर उच्च कॉन्ट्रास्ट (काळ्यावर पांढरा आणि पिवळा) सुरू करा. |
| `a11y.can.3` | Choose English, Hindi or Marathi with the language selector. | भाषा चयन से अंग्रेज़ी, हिन्दी या मराठी चुनें। | भाषा निवडीतून इंग्रजी, हिंदी किंवा मराठी निवडा. |
| `a11y.can.4` | Use "Skip to main content" to jump past the navigation. | नेविगेशन छोड़कर आगे जाने के लिए “मुख्य सामग्री पर जाएँ” का उपयोग करें। | नेव्हिगेशन टाळून पुढे जाण्यासाठी “मुख्य मजकुराकडे जा” वापरा. |
| `a11y.can.5` | Use every feature with a keyboard alone; focus is always visible. | हर सुविधा केवल कीबोर्ड से उपयोग करें; फ़ोकस हमेशा दिखाई देता है। | प्रत्येक सुविधा फक्त कीबोर्डने वापरा; फोकस नेहमी दिसतो. |
| `a11y.can.6` | Zoom to 200% or use a screen as narrow as 320 pixels without scrolling sideways. | 200% तक ज़ूम करें या 320 पिक्सेल जितनी संकरी स्क्रीन का उपयोग करें, बिना दाएँ-बाएँ स्क्रॉल किए। | 200% पर्यंत झूम करा किंवा 320 पिक्सेल इतकी अरुंद स्क्रीन वापरा, आडवे स्क्रोल न करता. |
| `a11y.built` | How we built it | हमने इसे कैसे बनाया | आम्ही हे कसे तयार केले |
| `a11y.built.1` | Page landmarks (header, navigation, main content, footer), one main heading per page, and a breadcrumb trail. | पृष्ठ लैंडमार्क (शीर्ष भाग, नेविगेशन, मुख्य सामग्री, पाद भाग), हर पृष्ठ पर एक मुख्य शीर्षक, और पृष्ठ मार्ग। | पानाचे विभाग (शीर्ष भाग, नेव्हिगेशन, मुख्य मजकूर, तळ भाग), प्रत्येक पानावर एक मुख्य शीर्षक, आणि पान मार्ग. |
| `a11y.built.2` | Every form control has a visible label, and required fields are marked. | हर फ़ॉर्म नियंत्रण का दिखाई देने वाला लेबल है, और अनिवार्य फ़ील्ड चिह्नित हैं। | प्रत्येक फॉर्म नियंत्रणाला दिसणारे लेबल आहे, आणि आवश्यक क्षेत्रे खूण केलेली आहेत. |
| `a11y.built.3` | Statuses are always shown as text with an icon, never by colour alone. | स्थितियाँ हमेशा आइकन सहित पाठ के रूप में दिखाई जाती हैं, केवल रंग से कभी नहीं। | स्थिती नेहमी चिन्हासह मजकुराच्या स्वरूपात दाखवली जाते, फक्त रंगाने कधीही नाही. |
| `a11y.built.4` | Text and controls meet AA contrast in both colour modes. | दोनों रंग मोड में पाठ और नियंत्रण AA कंट्रास्ट पूरा करते हैं। | दोन्ही रंग पद्धतींमध्ये मजकूर आणि नियंत्रणे AA कॉन्ट्रास्टची पूर्तता करतात. |
| `a11y.built.5` | Each page declares its language, and English passages inside a translated page are marked as English. | हर पृष्ठ अपनी भाषा घोषित करता है, और अनुवादित पृष्ठ के भीतर अंग्रेज़ी अंश अंग्रेज़ी के रूप में चिह्नित हैं। | प्रत्येक पान आपली भाषा घोषित करते, आणि अनुवादित पानातील इंग्रजी भाग इंग्रजी म्हणून खूण केलेले आहेत. |
| `a11y.limits` | Known limitations | ज्ञात सीमाएँ | ज्ञात मर्यादा |
| `a11y.limits.1` | Wide tables scroll inside their own box on small screens. | छोटी स्क्रीन पर चौड़ी तालिकाएँ अपने ही बॉक्स में स्क्रॉल होती हैं। | लहान स्क्रीनवर रुंद तक्ते त्यांच्या स्वतःच्या चौकटीत स्क्रोल होतात. |
| `a11y.limits.2` | The officer console and case histories are available in English only. | अधिकारी कंसोल और मामलों का इतिहास केवल अंग्रेज़ी में उपलब्ध है। | अधिकारी कन्सोल आणि प्रकरणांचा इतिहास फक्त इंग्रजीत उपलब्ध आहे. |
| `a11y.feedback` | Feedback | प्रतिक्रिया | अभिप्राय |
| `a11y.feedback.body` | This is a fictional demonstration, so feedback is not monitored. See <contact>Contact</contact>. | यह एक काल्पनिक प्रदर्शन है, इसलिए प्रतिक्रिया की निगरानी नहीं होती। <contact>संपर्क</contact> देखें। | हे काल्पनिक प्रात्यक्षिक आहे, त्यामुळे अभिप्रायावर लक्ष ठेवले जात नाही. <contact>संपर्क</contact> पहा. |

## Privacy and responsible use

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `privacy.title` | Privacy and responsible use | गोपनीयता और ज़िम्मेदार उपयोग | गोपनीयता आणि जबाबदार वापर |
| `privacy.lead` | What this demonstration does with data, and its limits. | यह प्रदर्शन डेटा के साथ क्या करता है, और इसकी सीमाएँ। | हे प्रात्यक्षिक माहितीचे काय करते, आणि त्याच्या मर्यादा. |
| `privacy.synthetic` | Synthetic data only | केवल सिंथेटिक डेटा | फक्त सिंथेटिक डेटा |
| `privacy.synthetic.body` | Every person, document and scheme on this portal is fictional. <b>Never upload real personal data or real identity documents.</b> | इस पोर्टल पर हर व्यक्ति, दस्तावेज़ और योजना काल्पनिक है। <b>वास्तविक व्यक्तिगत डेटा या वास्तविक पहचान दस्तावेज़ कभी अपलोड न करें।</b> | या पोर्टलवरील प्रत्येक व्यक्ती, कागदपत्र आणि योजना काल्पनिक आहे. <b>खरी वैयक्तिक माहिती किंवा खरी ओळखपत्रे कधीही अपलोड करू नका.</b> |
| `privacy.stored` | What is stored | क्या संग्रहीत होता है | काय साठवले जाते |
| `privacy.stored.1` | The documents you upload, the fields read from them, and their checks, in the demo database. | आपके अपलोड किए दस्तावेज़, उनसे पढ़े गए फ़ील्ड और उनकी जाँचें, डेमो डेटाबेस में। | तुम्ही अपलोड केलेली कागदपत्रे, त्यांतून वाचलेली क्षेत्रे आणि त्यांच्या तपासण्या, डेमो डेटाबेसमध्ये. |
| `privacy.stored.2` | Applications, decisions and an append-only audit history with actor names and times. | आवेदन, निर्णय, और कर्ता के नाम व समय के साथ केवल जोड़ने योग्य ऑडिट इतिहास। | अर्ज, निर्णय, आणि कर्त्याचे नाव व वेळेसह फक्त भर घालता येणारा लेखापरीक्षण इतिहास. |
| `privacy.stored.3` | Your text size, contrast and language preferences, and the keys to profiles you started, in your own browser only. An officer's sign-in is a cookie that ends after 8 hours or at sign-out. | आपकी अक्षर आकार, कंट्रास्ट और भाषा की पसंद, और आपके शुरू किए गए प्रोफ़ाइलों की कुंजियाँ, केवल आपके अपने ब्राउज़र में। अधिकारी का साइन-इन एक कुकी है जो 8 घंटे बाद या साइन आउट करने पर समाप्त हो जाती है। | तुमच्या अक्षरांचा आकार, कॉन्ट्रास्ट आणि भाषेच्या निवडी, आणि तुम्ही सुरू केलेल्या प्रोफाइल्सच्या किल्ल्या, फक्त तुमच्या स्वतःच्या ब्राउझरमध्ये. अधिकाऱ्याचे साइन-इन ही एक कुकी आहे जी 8 तासांनी किंवा साइन आउट केल्यावर संपते. |
| `privacy.reset` | The demo database is reset regularly, and everything in it is deleted. | डेमो डेटाबेस नियमित रूप से रीसेट होता है, और उसका सारा डेटा हटा दिया जाता है। | डेमो डेटाबेस नियमितपणे रीसेट केला जातो, आणि त्यातील सर्व माहिती हटवली जाते. |
| `privacy.reading` | Automated reading | स्वचालित पठन | स्वयंचलित वाचन |
| `privacy.reading.body` | Uploaded images may be sent to a third-party model (Google Gemini, free tier) to read their fields. Eligibility is never decided by the model: published rules decide, and officers decide uncertain cases. | अपलोड की गई छवियाँ फ़ील्ड पढ़ने के लिए किसी तृतीय-पक्ष मॉडल (Google Gemini, निःशुल्क स्तर) को भेजी जा सकती हैं। पात्रता का निर्णय कभी मॉडल नहीं करता: प्रकाशित नियम निर्णय करते हैं, और अनिश्चित मामलों का निर्णय अधिकारी करते हैं। | अपलोड केलेल्या प्रतिमा क्षेत्रे वाचण्यासाठी त्रयस्थ मॉडेलकडे (Google Gemini, मोफत स्तर) पाठवल्या जाऊ शकतात. पात्रतेचा निर्णय कधीही मॉडेल घेत नाही: प्रकाशित नियम निर्णय घेतात, आणि अनिश्चित प्रकरणांचा निर्णय अधिकारी घेतात. |
| `privacy.responsible` | Responsible use | ज़िम्मेदार उपयोग | जबाबदार वापर |

## Terms of use

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `terms.title` | Terms of use | उपयोग की शर्तें | वापराच्या अटी |
| `terms.lead` | The conditions for using this demonstration portal. | इस प्रदर्शन पोर्टल के उपयोग की शर्तें। | हे प्रात्यक्षिक पोर्टल वापरण्याच्या अटी. |
| `terms.demo` | A demonstration, not a service | एक प्रदर्शन, सेवा नहीं | प्रात्यक्षिक, सेवा नव्हे |
| `terms.demo.body` | The VerifyOnce Citizen Service Portal is a hackathon demonstration by a fictional Department of Citizen Services (Demo). It does not provide real benefits, decisions or advice, and its results have no legal effect. | VerifyOnce नागरिक सेवा पोर्टल एक काल्पनिक नागरिक सेवा विभाग (डेमो) का हैकाथॉन प्रदर्शन है। यह वास्तविक लाभ, निर्णय या सलाह नहीं देता, और इसके परिणामों का कोई कानूनी प्रभाव नहीं है। | VerifyOnce नागरी सेवा पोर्टल हे काल्पनिक नागरी सेवा विभागाचे (डेमो) हॅकेथॉन प्रात्यक्षिक आहे. ते खरे लाभ, निर्णय किंवा सल्ला देत नाही, आणि त्याच्या निकालांना कोणताही कायदेशीर परिणाम नाही. |
| `terms.use` | Acceptable use | स्वीकार्य उपयोग | स्वीकार्य वापर |
| `terms.use.1` | Use synthetic data only. Do not upload real documents or personal data. | केवल सिंथेटिक डेटा का उपयोग करें। वास्तविक दस्तावेज़ या व्यक्तिगत डेटा अपलोड न करें। | फक्त सिंथेटिक डेटा वापरा. खरी कागदपत्रे किंवा वैयक्तिक माहिती अपलोड करू नका. |
| `terms.use.2` | Do not try to overload the service. Uploads and applications are rate-limited per network address. | सेवा पर अधिक भार डालने का प्रयास न करें। अपलोड और आवेदन हर नेटवर्क पते के लिए सीमित हैं। | सेवेवर जास्त भार टाकण्याचा प्रयत्न करू नका. अपलोड आणि अर्ज प्रत्येक नेटवर्क पत्त्यासाठी मर्यादित आहेत. |
| `terms.use.3` | Do not try to guess the officer PIN. Wrong attempts are limited. | अधिकारी PIN का अनुमान लगाने का प्रयास न करें। गलत प्रयास सीमित हैं। | अधिकारी PIN चा अंदाज लावण्याचा प्रयत्न करू नका. चुकीचे प्रयत्न मर्यादित आहेत. |
| `terms.warranty` | No warranty | कोई वारंटी नहीं | कोणतीही हमी नाही |
| `terms.warranty.body` | The portal is provided as it is, may change or be reset at any time, and may be unavailable without notice. | पोर्टल जैसा है वैसा ही उपलब्ध कराया गया है, किसी भी समय बदला या रीसेट किया जा सकता है, और बिना सूचना के अनुपलब्ध हो सकता है। | पोर्टल जसे आहे तसे उपलब्ध करून दिले आहे, ते कधीही बदलले किंवा रीसेट केले जाऊ शकते, आणि सूचनेशिवाय अनुपलब्ध असू शकते. |
| `terms.translation` | Translations | अनुवाद | अनुवाद |
| `terms.translation.body` | Hindi and Marathi pages are translated for the demonstration. Where they differ, the English text is the reference. | हिन्दी और मराठी पृष्ठ प्रदर्शन के लिए अनुवादित हैं। जहाँ अंतर हो, वहाँ अंग्रेज़ी पाठ ही प्रामाणिक संदर्भ है। | हिंदी आणि मराठी पाने प्रात्यक्षिकासाठी अनुवादित आहेत. जिथे फरक असेल, तिथे इंग्रजी मजकूर हाच अधिकृत संदर्भ आहे. |

## Contact

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `contact.title` | Contact | संपर्क | संपर्क |
| `contact.lead` | Contact details for this fictional department. | इस काल्पनिक विभाग के संपर्क विवरण। | या काल्पनिक विभागाचे संपर्क तपशील. |
| `contact.body` | <b>Department of Citizen Services (Demo)</b> is fictional, and no office, phone line or mailbox exists. Messages are not monitored. | <b>नागरिक सेवा विभाग (डेमो)</b> काल्पनिक है, और कोई कार्यालय, फ़ोन लाइन या मेलबॉक्स मौजूद नहीं है। संदेशों की निगरानी नहीं होती। | <b>नागरी सेवा विभाग (डेमो)</b> काल्पनिक आहे, आणि कोणतेही कार्यालय, फोन लाइन किंवा मेलबॉक्स अस्तित्वात नाही. संदेशांवर लक्ष ठेवले जात नाही. |
| `contact.helpdesk` | Helpdesk (illustration only) | हेल्पडेस्क (केवल उदाहरण) | मदत कक्ष (फक्त उदाहरण) |
| `contact.email` | Email: helpdesk@example.org (a reserved example address; nothing is delivered) | ईमेल: helpdesk@example.org (एक आरक्षित उदाहरण पता; कुछ भी डिलीवर नहीं होता) | ईमेल: helpdesk@example.org (राखीव उदाहरण पत्ता; काहीही पोहोचवले जात नाही) |
| `contact.hours` | Hours: not applicable, this is a demonstration | समय: लागू नहीं, यह एक प्रदर्शन है | वेळ: लागू नाही, हे प्रात्यक्षिक आहे |
| `contact.before` | Before you write | लिखने से पहले | लिहिण्यापूर्वी |
| `contact.before.body` | Most questions are answered in <help>Help and FAQs</help>. For how decisions are made, see <how>How it works</how>. | अधिकांश प्रश्नों के उत्तर <help>सहायता और सामान्य प्रश्न</help> में हैं। निर्णय कैसे लिए जाते हैं, यह जानने के लिए <how>यह कैसे काम करता है</how> देखें। | बहुतेक प्रश्नांची उत्तरे <help>मदत आणि वारंवार विचारले जाणारे प्रश्न</help> येथे आहेत. निर्णय कसे घेतले जातात हे जाणून घेण्यासाठी <how>हे कसे काम करते</how> पहा. |

## Sitemap

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `sitemap.title` | Sitemap | साइटमैप | साइटमॅप |
| `sitemap.lead` | Every page on this portal. | इस पोर्टल के सभी पृष्ठ। | या पोर्टलवरील सर्व पाने. |
| `sitemap.main` | Main pages | मुख्य पृष्ठ | मुख्य पाने |
| `sitemap.citizen` | Citizen services | नागरिक सेवाएँ | नागरी सेवा |
| `sitemap.officers` | Officers | अधिकारी | अधिकारी |
| `sitemap.policies` | Policies and contact | नीतियाँ और संपर्क | धोरणे आणि संपर्क |
| `sitemap.home` | Home | मुखपृष्ठ | मुख्यपृष्ठ |
| `sitemap.overview` | Citizen services overview | नागरिक सेवाओं का सारांश | नागरी सेवांचा सारांश |

## Page not found

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `notFound.title` | Page not found | पृष्ठ नहीं मिला | पान सापडले नाही |
| `notFound.lead` | That address is not part of this portal. | यह पता इस पोर्टल का हिस्सा नहीं है। | हा पत्ता या पोर्टलचा भाग नाही. |
| `notFound.body` | Go to the <home>home page</home> or see the <sitemap>sitemap</sitemap>. | <home>मुखपृष्ठ</home> पर जाएँ या <sitemap>साइटमैप</sitemap> देखें। | <home>मुख्यपृष्ठावर</home> जा किंवा <sitemap>साइटमॅप</sitemap> पहा. |

## Scheme names and descriptions

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `scheme.state_student_scholarship.name` | State Student Scholarship | राज्य छात्र छात्रवृत्ति | राज्य विद्यार्थी शिष्यवृत्ती |
| `scheme.state_student_scholarship.description` | Annual scholarship for students from lower-income families who scored at least 60% in their last qualifying exam. | कम आय वाले परिवारों के उन छात्रों के लिए वार्षिक छात्रवृत्ति, जिन्होंने अपनी पिछली अर्हक परीक्षा में कम से कम 60% अंक प्राप्त किए हों। | कमी उत्पन्न असलेल्या कुटुंबांतील, मागील पात्रता परीक्षेत किमान 60% गुण मिळवलेल्या विद्यार्थ्यांसाठी वार्षिक शिष्यवृत्ती. |
| `scheme.income_based_fee_waiver.name` | Income-Based Fee Waiver | आय-आधारित शुल्क माफ़ी | उत्पन्नावर आधारित शुल्क माफी |
| `scheme.income_based_fee_waiver.description` | Tuition fee waiver for students from families with an annual income of at most 450000 INR. There is no marks requirement. | जिन परिवारों की वार्षिक आय अधिकतम 450000 रुपये है, उनके छात्रों के लिए शिक्षण शुल्क माफ़ी। इसमें अंकों की कोई शर्त नहीं है। | वार्षिक उत्पन्न कमाल 450000 रुपये असलेल्या कुटुंबांतील विद्यार्थ्यांसाठी शिक्षण शुल्क माफी. गुणांची कोणतीही अट नाही. |
| `scheme.merit_book_grant.name` | Merit Book Grant | मेधा पुस्तक अनुदान | गुणवत्ता पुस्तक अनुदान |
| `scheme.merit_book_grant.description` | A grant for textbooks for students who scored at least 75% and whose family income is at most 500000 INR. | उन छात्रों के लिए पाठ्यपुस्तक अनुदान, जिन्होंने कम से कम 75% अंक प्राप्त किए हों और जिनकी पारिवारिक आय अधिकतम 500000 रुपये हो। | किमान 75% गुण मिळवलेल्या आणि कौटुंबिक उत्पन्न कमाल 500000 रुपये असलेल्या विद्यार्थ्यांसाठी पाठ्यपुस्तक अनुदान. |

## Demo applicant scenarios

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `scenario.seed-approve` | Approval: every rule passes; name initials differ but match | स्वीकृति: हर नियम पूरा; नाम के आद्याक्षर अलग हैं, पर मेल खाते हैं | मंजुरी: प्रत्येक नियम पूर्ण; नावातील आद्याक्षरे वेगळी असली तरी जुळतात |
| `scenario.seed-reject-income` | Rejection: income above both limits | अस्वीकृति: आय दोनों सीमाओं से अधिक | नामंजुरी: उत्पन्न दोन्ही मर्यादांपेक्षा जास्त |
| `scenario.seed-below-marks` | Rejection: marks below 60% (fails scholarship, passes fee waiver) | अस्वीकृति: अंक 60% से कम (छात्रवृत्ति नहीं, शुल्क माफ़ी मिलती है) | नामंजुरी: गुण 60% पेक्षा कमी (शिष्यवृत्ती नाही, शुल्क माफी मिळते) |
| `scenario.seed-name-mismatch` | Review: income certificate spells the name differently (Ishan Rau vs Ishan Rao) | समीक्षा: आय प्रमाण पत्र पर नाम की वर्तनी अलग है (Ishan Rau बनाम Ishan Rao) | छाननी: उत्पन्नाच्या दाखल्यावर नावाचे स्पेलिंग वेगळे आहे (Ishan Rau विरुद्ध Ishan Rao) |
| `scenario.seed-low-confidence` | Review: marksheet is a blurry, low-contrast scan | समीक्षा: अंकपत्र का स्कैन धुंधला और कम कंट्रास्ट वाला है | छाननी: गुणपत्रिकेचे स्कॅन धूसर आणि कमी कॉन्ट्रास्टचे आहे |

## Backend sentences (templates filled with the backend's values)

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `msg.sep.vs` | vs | बनाम | विरुद्ध |
| `msg.sep.comma` | ,  | ,  | ,  |
| `msg.reason.approve` | Approved for {scheme}: {passed}. | {scheme} के लिए स्वीकृत: {passed}। | {scheme} या योजनेसाठी मंजूर: {passed}. |
| `msg.reason.reject` | Not eligible for {scheme}: {failed}. | {scheme} के लिए पात्र नहीं: {failed}। | {scheme} या योजनेसाठी पात्र नाही: {failed}. |
| `msg.reason.rejectPassed` | Not eligible for {scheme}: {failed}. Passed: {passed}. | {scheme} के लिए पात्र नहीं: {failed}। पूरी हुई शर्तें: {passed}। | {scheme} या योजनेसाठी पात्र नाही: {failed}. पूर्ण झालेल्या अटी: {passed}. |
| `msg.reason.review` | Sent to an officer for review. {scheme} was not decided automatically because {problems}. | समीक्षा के लिए अधिकारी को भेजा गया। {scheme} का निर्णय स्वचालित रूप से नहीं हुआ, क्योंकि {problems}। | छाननीसाठी अधिकाऱ्याकडे पाठवले. {scheme} या योजनेचा निर्णय स्वयंचलितपणे झाला नाही, कारण {problems}. |
| `msg.reason.officerApproved` | Approved by officer {officer} after review. | समीक्षा के बाद अधिकारी {officer} द्वारा स्वीकृत। | छाननीनंतर अधिकारी {officer} यांनी मंजूर केले. |
| `msg.reason.officerApprovedNote` | Approved by officer {officer} after review. Note: {note} | समीक्षा के बाद अधिकारी {officer} द्वारा स्वीकृत। टिप्पणी: {note} | छाननीनंतर अधिकारी {officer} यांनी मंजूर केले. टीप: {note} |
| `msg.reason.officerRejected` | Rejected by officer {officer}: {note} | अधिकारी {officer} द्वारा अस्वीकृत: {note} | अधिकारी {officer} यांनी नामंजूर केले: {note} |
| `msg.reason.officerOverride` | Officer {officer} overrode the suggested verdict ({from} to {to}): {note} | अधिकारी {officer} ने सुझाए गए निर्णय को बदला ({from} से {to}): {note} | अधिकारी {officer} यांनी सुचवलेला निर्णय बदलला ({from} ऐवजी {to}): {note} |
| `msg.rule.existsPass` | {field} is on file | {field} उपलब्ध है | {field} उपलब्ध आहे |
| `msg.rule.existsFail` | No document shows {field} | किसी दस्तावेज़ में {field} नहीं है | कोणत्याही कागदपत्रात {field} नाही |
| `msg.rule.minPass` | {field} {value} meets the minimum of {expected} | {field} {value}, न्यूनतम {expected} की शर्त पूरी | {field} {value}, किमान {expected} ची अट पूर्ण |
| `msg.rule.minFail` | {field} {value} is below the minimum of {expected} | {field} {value}, न्यूनतम {expected} से कम | {field} {value}, किमान {expected} पेक्षा कमी |
| `msg.rule.maxPass` | {field} {value} is within the limit of {expected} | {field} {value}, सीमा {expected} के भीतर | {field} {value}, मर्यादा {expected} च्या आत |
| `msg.rule.maxFail` | {field} {value} is above the limit of {expected} | {field} {value}, सीमा {expected} से अधिक | {field} {value}, मर्यादा {expected} पेक्षा जास्त |
| `msg.rule.eqPass` | {field} is {value}, as required | {field} {value} है, जैसा आवश्यक है | {field} {value} आहे, आवश्यकतेनुसार |
| `msg.rule.eqFail` | {field} is {value}, but must be {expected} | {field} {value} है, जबकि {expected} होना चाहिए | {field} {value} आहे, परंतु {expected} असणे आवश्यक आहे |
| `msg.rule.inPass` | {field} {value} is one of the accepted values | {field} {value} स्वीकार्य मानों में से है | {field} {value} स्वीकार्य मूल्यांपैकी आहे |
| `msg.rule.inFail` | {field} {value} is not one of: {expected} | {field} {value} इनमें से नहीं है: {expected} | {field} {value} यांपैकी नाही: {expected} |
| `msg.rule.unresolved` | {field} could not be checked: {issue} | {field} की जाँच नहीं हो सकी: {issue} | {field} तपासता आले नाही: {issue} |
| `msg.requirement.incomeMax` | Annual family income must be at most {amount} INR. | वार्षिक पारिवारिक आय अधिकतम {amount} रुपये होनी चाहिए। | वार्षिक कौटुंबिक उत्पन्न कमाल {amount} रुपये असावे. |
| `msg.requirement.marksMin` | Marks in the last qualifying exam must be at least {percent}%. | पिछली अर्हक परीक्षा में कम से कम {percent}% अंक होने चाहिए। | मागील पात्रता परीक्षेत किमान {percent}% गुण असावेत. |
| `msg.issue.missing` | {field} is missing from the documents | दस्तावेज़ों में {field} उपलब्ध नहीं है | कागदपत्रांमध्ये {field} उपलब्ध नाही |
| `msg.issue.invalid` | {field} could not be used {details} | {field} का उपयोग नहीं हो सका: {details} | {field} वापरता आले नाही: {details} |
| `msg.issue.invalidPart` | on the {doc}: {problem} | {doc} पर: {problem} | {doc} या कागदपत्रावर: {problem} |
| `msg.issue.lowQuality` | {field} comes only from the {docs}, whose image is blurry or low-contrast | {field} केवल {docs} से मिला है, जिसकी छवि धुंधली या कम कंट्रास्ट वाली है | {field} फक्त {docs} या कागदपत्रातून मिळाले आहे, ज्याची प्रतिमा धूसर किंवा कमी कॉन्ट्रास्टची आहे |
| `msg.issue.lowConfidence` | {field} was read from the {doc} with confidence {confidence}, below the {cutoff} cutoff | {field} {doc} से {confidence} विश्वास स्तर पर पढ़ा गया, जो {cutoff} की सीमा से कम है | {field} {doc} या कागदपत्रातून {confidence} विश्वास पातळीवर वाचले गेले, जी {cutoff} या मर्यादेपेक्षा कमी आहे |
| `msg.issue.conflict` | {field} differs across documents: {groups} | दस्तावेज़ों में {field} अलग-अलग है: {groups} | कागदपत्रांमध्ये {field} वेगवेगळे आहे: {groups} |
| `msg.issue.conflictPart` | '{value}' ({docs}) | '{value}' ({docs}) | '{value}' ({docs}) |
| `msg.check.noValue` | No value could be read | कोई मान पढ़ा नहीं जा सका | कोणतेही मूल्य वाचता आले नाही |
| `msg.check.lowQuality` | Image is blurry or low-contrast, so an officer must check it | छवि धुंधली या कम कंट्रास्ट वाली है, इसलिए अधिकारी को इसकी जाँच करनी होगी | प्रतिमा धूसर किंवा कमी कॉन्ट्रास्टची आहे, म्हणून अधिकाऱ्याने तिची तपासणी करणे आवश्यक आहे |
| `msg.check.confidenceLow` | Confidence {confidence} is below the {cutoff} cutoff | विश्वास स्तर {confidence}, {cutoff} की सीमा से कम है | विश्वास पातळी {confidence}, {cutoff} या मर्यादेपेक्षा कमी आहे |
| `msg.check.crossDoc` | {field} differs from {others} | {field} इनसे मेल नहीं खाता: {others} | {field} यांच्याशी जुळत नाही: {others} |
| `msg.check.crossDocPart` | '{value}' on the {doc} | {doc} पर '{value}' | {doc} या कागदपत्रावरील '{value}' |
| `msg.check.noLetters` | {field} contains no letters | {field} में कोई अक्षर नहीं है | {field} मध्ये एकही अक्षर नाही |
| `msg.check.dateInvalid` | Date of birth {value} is not a valid date | जन्म तिथि {value} मान्य तिथि नहीं है | जन्मतारीख {value} ही वैध तारीख नाही |
| `msg.check.dateFuture` | Date of birth {value} is in the future | जन्म तिथि {value} भविष्य की है | जन्मतारीख {value} भविष्यातील आहे |
| `msg.check.dateOld` | Date of birth {value} is before 1900 | जन्म तिथि {value} वर्ष 1900 से पहले की है | जन्मतारीख {value} वर्ष 1900 पूर्वीची आहे |
| `msg.check.incomeWhole` | Annual income {value} is not a whole number of rupees | वार्षिक आय {value} रुपये की पूर्ण संख्या नहीं है | वार्षिक उत्पन्न {value} ही रुपयांची पूर्ण संख्या नाही |
| `msg.check.incomeNegative` | Annual income {value} is negative | वार्षिक आय {value} ऋणात्मक है | वार्षिक उत्पन्न {value} ऋण आहे |
| `msg.check.marksNumber` | Marks percentage {value} is not a number | अंक प्रतिशत {value} संख्या नहीं है | गुणांची टक्केवारी {value} ही संख्या नाही |
| `msg.check.marksRange` | Marks percentage {value} is outside 0-100 | अंक प्रतिशत {value}, 0-100 की सीमा से बाहर है | गुणांची टक्केवारी {value}, 0-100 या मर्यादेबाहेर आहे |
| `msg.check.idDigits` | ID number has {count} readable digits; 4 are needed | पहचान संख्या के {count} अंक पढ़े जा सके; 4 अंक आवश्यक हैं | ओळख क्रमांकाचे {count} अंक वाचता आले; 4 अंक आवश्यक आहेत |
| `msg.error.uploads` | Too many uploads from your network. Wait {wait} seconds and try again. | आपके नेटवर्क से बहुत अधिक अपलोड हुए हैं। {wait} सेकंड प्रतीक्षा करें और दोबारा प्रयास करें। | तुमच्या नेटवर्कवरून खूप जास्त अपलोड झाले आहेत. {wait} सेकंद थांबा आणि पुन्हा प्रयत्न करा. |
| `msg.error.applications` | Too many applications from your network. Wait {wait} seconds and try again. | आपके नेटवर्क से बहुत अधिक आवेदन हुए हैं। {wait} सेकंड प्रतीक्षा करें और दोबारा प्रयास करें। | तुमच्या नेटवर्कवरून खूप जास्त अर्ज झाले आहेत. {wait} सेकंद थांबा आणि पुन्हा प्रयत्न करा. |
| `msg.error.type` | Only PNG or JPG images are accepted. PDF, GIF, WEBP and other files are not supported. | केवल PNG या JPG छवियाँ स्वीकार की जाती हैं। PDF, GIF, WEBP और अन्य फ़ाइलें समर्थित नहीं हैं। | फक्त PNG किंवा JPG प्रतिमा स्वीकारल्या जातात. PDF, GIF, WEBP आणि इतर फाइल्स समर्थित नाहीत. |
| `msg.error.size` | The file is larger than {mb} MB. Upload a PNG or JPG image under {mb} MB. | फ़ाइल {mb} MB से बड़ी है। {mb} MB से छोटी PNG या JPG छवि अपलोड करें। | फाइल {mb} MB पेक्षा मोठी आहे. {mb} MB पेक्षा लहान PNG किंवा JPG प्रतिमा अपलोड करा. |
| `msg.error.empty` | The file is empty. Choose a PNG or JPG image of the document. | फ़ाइल खाली है। दस्तावेज़ की PNG या JPG छवि चुनें। | फाइल रिकामी आहे. कागदपत्राची PNG किंवा JPG प्रतिमा निवडा. |
| `msg.error.samplesOnly` | This public demo accepts the sample documents only, so no model runs for unknown files. Pick a sample document, or enter the officer PIN to upload your own synthetic image. | यह सार्वजनिक डेमो केवल नमूना दस्तावेज़ स्वीकार करता है, ताकि अज्ञात फ़ाइलों के लिए कोई मॉडल न चले। कोई नमूना दस्तावेज़ चुनें, या अपनी सिंथेटिक छवि अपलोड करने के लिए अधिकारी PIN दर्ज करें। | हा सार्वजनिक डेमो फक्त नमुना कागदपत्रे स्वीकारतो, जेणेकरून अनोळखी फाइल्ससाठी कोणतेही मॉडेल चालणार नाही. नमुना कागदपत्र निवडा, किंवा तुमची स्वतःची सिंथेटिक प्रतिमा अपलोड करण्यासाठी अधिकारी PIN टाका. |
| `msg.error.pinWrong` | That officer PIN is not correct. | यह अधिकारी PIN सही नहीं है। | हा अधिकारी PIN बरोबर नाही. |
| `msg.error.unreachable` | Can't reach the VerifyOnce server. Check that it is running, then try again. | VerifyOnce सर्वर से संपर्क नहीं हो पा रहा है। जाँचें कि वह चालू है, फिर दोबारा प्रयास करें। | VerifyOnce सर्व्हरशी संपर्क होत नाही. तो सुरू आहे का ते तपासा, नंतर पुन्हा प्रयत्न करा. |
| `msg.error.awaiting` | {scheme} is awaiting an officer decision. Documents you upload are included in their review. | {scheme} पर अधिकारी के निर्णय की प्रतीक्षा है। आपके अपलोड किए दस्तावेज़ उनकी समीक्षा में शामिल होंगे। | {scheme} या योजनेवर अधिकाऱ्याच्या निर्णयाची प्रतीक्षा आहे. तुम्ही अपलोड केलेली कागदपत्रे त्यांच्या छाननीत समाविष्ट केली जातील. |
| `msg.error.decided` | {scheme} was decided by an officer ({verdict}); ask the office to reopen it | {scheme} पर अधिकारी निर्णय ले चुके हैं ({verdict}); इसे दोबारा खोलने के लिए कार्यालय से अनुरोध करें | {scheme} या योजनेवर अधिकाऱ्याने निर्णय घेतला आहे ({verdict}); ती पुन्हा उघडण्यासाठी कार्यालयाला विनंती करा |
| `msg.error.page` | Something went wrong in the page. Reload and try again. | पृष्ठ में कोई त्रुटि हुई। पृष्ठ दोबारा लोड करें और फिर प्रयास करें। | पानात त्रुटी आली. पान पुन्हा लोड करा आणि पुन्हा प्रयत्न करा. |

## Other

| Key | English | Hindi | Marathi |
|---|---|---|---|
| `issuer.title` | What "checked" means | "जाँचा गया" का अर्थ | "तपासलेले" म्हणजे काय |
| `issuer.body` | A checked field passed VerifyOnce's own checks: it is readable, plausible and consistent with your other documents. It has not been confirmed with the authority that issued the document. This demo is not connected to any issuing authority. | जाँची गई फ़ील्ड VerifyOnce की अपनी जाँचों में सही पाई गई है: वह पढ़ी जा सकती है, संभव है और आपके अन्य दस्तावेज़ों से मेल खाती है। दस्तावेज़ जारी करने वाले प्राधिकरण से इसकी पुष्टि नहीं हुई है। यह डेमो किसी भी जारी करने वाले प्राधिकरण से जुड़ा नहीं है। | तपासलेले क्षेत्र VerifyOnce च्या स्वतःच्या तपासण्यांत योग्य ठरले आहे: ते वाचता येते, शक्य आहे आणि तुमच्या इतर कागदपत्रांशी जुळते. कागदपत्र देणाऱ्या प्राधिकरणाकडून त्याची खात्री झालेली नाही. हा डेमो कोणत्याही कागदपत्र देणाऱ्या प्राधिकरणाशी जोडलेला नाही. |
| `issuer.short` | "Checked" means VerifyOnce's own checks passed. Documents are not yet confirmed with the issuing authority. | "जाँचा गया" का अर्थ है कि VerifyOnce की अपनी जाँच में सही पाया गया। दस्तावेज़ों की अभी जारी करने वाले प्राधिकरण से पुष्टि नहीं होती। | "तपासलेले" म्हणजे VerifyOnce च्या स्वतःच्या तपासणीत योग्य ठरले. कागदपत्रांची अद्याप देणाऱ्या प्राधिकरणाकडून खात्री होत नाही. |
| `issuer.status` | Issuer confirmation: not connected | जारी करने वाले प्राधिकरण से पुष्टि: जुड़ा नहीं | देणाऱ्या प्राधिकरणाकडून खात्री: जोडलेले नाही |
