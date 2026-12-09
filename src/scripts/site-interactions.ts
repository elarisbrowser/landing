import { useAlphaApplication } from "./hooks/useAlphaApplication";
import { useFooterNavigationVisibility } from "./hooks/useFooterNavigationVisibility";
import { useIntroSequence } from "./hooks/useIntroSequence";
import { useNavigationHighlight } from "./hooks/useNavigationHighlight";
import { useScrollReveals } from "./hooks/useScrollReveals";

useIntroSequence();
useNavigationHighlight();
useScrollReveals();
useFooterNavigationVisibility();
useAlphaApplication();
