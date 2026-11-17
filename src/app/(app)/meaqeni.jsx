import { useState } from "react";
import { ScreenContainer, Tabs } from "../../components/ui";
import { MeterChecker } from "../../components/MeterChecker";
import { MeterTables } from "../../components/MeterTables";
import { useT } from "../../hooks/useAppLanguage";

const TABS = [
  { key: "checker" },
  { key: "tables" },
];

export default function Meaqeni() {
  const [tab, setTab] = useState("checker");
  const t = useT();

  return (
    <ScreenContainer scroll keyboardAvoiding>
      <Tabs tabs={TABS.map((x) => ({ ...x, label: t(`meter.tab.${x.key}`) }))} value={tab} onChange={setTab} />

      {tab === "checker" ? <MeterChecker /> : <MeterTables />}
    </ScreenContainer>
  );
}
