import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { appConfig } from "@/config/app.config";
import { useAppStore } from "@/store/useAppStore";
import { clearTemporaryStorage } from "@/lib/storage";
import { loadCollageFonts } from "@/lib/fonts";
import LoginScreen from "@/components/login/LoginScreen";
import TrustAnimation from "@/components/celebration/TrustAnimation";
import DiscoScreen from "@/components/celebration/DiscoScreen";
import IdentityVerification from "@/components/verification/IdentityVerification";
import InstagramProfile from "@/components/instagram/InstagramProfile";
import UploadScreen from "@/components/upload/UploadScreen";
import CollageEditor from "@/components/collage/CollageEditor";
import GeneratingScreen from "@/components/generating/GeneratingScreen";
import FinalScreen from "@/components/final/FinalScreen";

// Every page load starts a brand-new session: leftover temporary storage is wiped.
clearTemporaryStorage();

export default function App() {
  const stage = useAppStore((s) => s.stage);

  useEffect(() => { void loadCollageFonts(); }, []);

  useEffect(() => {
    document.title = stage === "login" ? appConfig.neutralTitle : appConfig.appTitle;
  }, [stage]);

  const screens = {
    login: <LoginScreen />,
    trust: <TrustAnimation />,
    disco: <DiscoScreen />,
    verification: <IdentityVerification />,
    profile: <InstagramProfile />,
    upload: <UploadScreen />,
    editor: <CollageEditor />,
    generating: <GeneratingScreen />,
    final: <FinalScreen />,
  } as const;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stage}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: stage === "disco" || stage === "verification" ? 0.05 : 0.3 }}
      >
        {screens[stage]}
      </motion.div>
    </AnimatePresence>
  );
}
