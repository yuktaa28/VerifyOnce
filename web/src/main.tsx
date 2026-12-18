import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-ext-400.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/source-sans-3/latin-ext-600.css";
import "@fontsource/source-sans-3/latin-700.css";
import "@fontsource/source-sans-3/latin-ext-700.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "@fontsource/noto-sans-devanagari/devanagari-600.css";
import "@fontsource/noto-sans-devanagari/devanagari-700.css";
import "./index.css";
import { ApplicantsProvider } from "./components/applicants";
import { Layout } from "./components/Layout";
import { OfficerScope, OfficerSessionProvider } from "./components/officer";
import { SystemProvider } from "./components/status";
import { I18nProvider } from "./i18n";
import { applySavedPrefs } from "./prefs";
import { CaseView } from "./pages/CaseView";
import { CitizenApply, CitizenHub, CitizenTrack, CitizenUpload } from "./pages/Citizen";
import { Console } from "./pages/Console";
import { HowItWorks } from "./pages/HowItWorks";
import { Accessibility, Contact, Help, Privacy, Sitemap, Terms } from "./pages/InfoPages";
import { Landing } from "./pages/Landing";
import { NotFound } from "./pages/NotFound";

applySavedPrefs();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <SystemProvider>
        <ApplicantsProvider>
          <OfficerSessionProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Landing />} />
                <Route path="citizen" element={<CitizenHub />} />
                <Route path="citizen/upload" element={<CitizenUpload />} />
                <Route path="citizen/apply" element={<CitizenApply />} />
                <Route path="citizen/track" element={<CitizenTrack />} />
                <Route path="console" element={<OfficerScope><Console /></OfficerScope>} />
                <Route path="console/case/:id" element={<OfficerScope><CaseView /></OfficerScope>} />
                <Route path="how-it-works" element={<HowItWorks />} />
                <Route path="help" element={<Help />} />
                <Route path="accessibility" element={<Accessibility />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="contact" element={<Contact />} />
                <Route path="sitemap" element={<Sitemap />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
          </OfficerSessionProvider>
        </ApplicantsProvider>
      </SystemProvider>
    </I18nProvider>
  </StrictMode>,
);
