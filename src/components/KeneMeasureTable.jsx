import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fontFamily, radii, spacing } from "../theme";
import { useT } from "../hooks/useAppLanguage";
import { useWindowDimensions } from "../hooks/useWindowDimensions";

const CELL_MIN_WIDTH = 700;

function Cell({ children, flex = 1, bold, header, last, style }) {
  const small = useWindowDimensions().width < CELL_MIN_WIDTH + 40;
  return (
    <View
      style={[
        styles.cell,
        { flex },
        header && styles.cellHeader,
        !last && styles.cellBorderRight,
        style,
      ]}
    >
      <Text style={[styles.cellText, small && styles.cellTextSmall, bold && styles.cellTextBold, header && styles.cellTextHeader]}>{children}</Text>
    </View>
  );
}

function SubHeaderRow({ last }) {
  const t = useT();
  return (
    <View style={[styles.row, !last && styles.rowBorderBottom]}>
      <Cell flex={1}>{t("nibab.wedaqi")}</Cell>
      <Cell flex={1}>{t("nibab.tetay")}</Cell>
      <Cell flex={1}>{t("nibab.tenesh")}</Cell>
      <Cell flex={1} last>
        {t("nibab.seyaf")}
      </Cell>
    </View>
  );
}

// Stretches to the row's height so the column borders run the full height of a tall lead cell.
function QuadRow({ values, borderBottom }) {
  return (
    <View style={[styles.row, styles.quadRow, borderBottom && styles.rowBorderBottom]}>
      <Cell flex={1}>{values.wedaqi}</Cell>
      <Cell flex={1}>{values.tetay}</Cell>
      <Cell flex={1}>{values.tenesh}</Cell>
      <Cell flex={1} last>
        {values.siyaf}
      </Cell>
    </View>
  );
}

// Wide enough, the two halves stand side by side as printed; on a phone they are stacked, so
// no column is cut off.
export function KeneMeasureTable(props) {
  const narrow = useWindowDimensions().width < CELL_MIN_WIDTH + 40;
  const { rows } = props;
  if (!narrow || !rows.some((row) => row.medeb) || !rows.some((row) => row.mewqe)) return <Sheet {...props} narrow={narrow} />;
  const medeb = rows.filter((row) => row.medeb).map((row) => ({ ...row, mewqe: "", bet: [] }));
  const mewqe = rows.filter((row) => row.mewqe).map((row) => ({ ...row, medeb: "" }));
  return (
    <View>
      <Sheet {...props} rows={medeb} narrow />
      <Sheet {...props} title={null} rows={mewqe} narrow />
    </View>
  );
}

function Sheet({ title, rowGroupLabel, receivingLabel, houseLabel, mewqeHeaderLabel, rows, narrow }) {
  const t = useT();
  // A table with one side only (ልውጥ ሚ በዝሑ has no መደብ, ዋዜማ መክፈቻ no መውቀዒ ቤት) drops the
  // other side's columns rather than printing them empty.
  const hasMedeb = rows.some((row) => row.medeb);
  const hasMewqe = rows.some((row) => row.mewqe) || !hasMedeb;

  return (
    <View style={styles.wrapper}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        style={{ width: "100%" }}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.table, narrow ? styles.tableNarrow : { minWidth: hasMedeb && hasMewqe ? CELL_MIN_WIDTH : CELL_MIN_WIDTH / 2 }]}>
          {/* Header row A */}
          <View style={[styles.row, styles.rowBorderBottom]}>
            {hasMedeb ? (
              <>
                <Cell flex={1.3} header bold>
                  {t("part.lead")}
                </Cell>
                <Cell flex={4} header bold last={!hasMewqe}>
                  {t("part.leadReply")}
                </Cell>
              </>
            ) : null}
            {hasMewqe ? (
              <>
                <Cell flex={1.3} header bold>
                  {t("part.rhyme")}
                </Cell>
                <Cell flex={4} header bold last>
                  {t("part.rhymeReply")}
                </Cell>
              </>
            ) : null}
          </View>

          {/* Header row B + C, with the lead columns spanning both */}
          <View style={[styles.row, styles.rowBorderBottom]}>
            {hasMedeb ? (
              <>
                <Cell flex={1.3} header bold style={styles.rowGroupCell}>
                  {rowGroupLabel}
                </Cell>
                <View style={{ flex: 4 }}>
                  {receivingLabel ? (
                    <View style={[styles.row, styles.rowBorderBottom]}>
                      <Cell flex={4} header bold last>
                        {receivingLabel}
                      </Cell>
                    </View>
                  ) : null}
                  <SubHeaderRow last />
                </View>
              </>
            ) : null}
            {hasMewqe ? (
              <>
                <Cell flex={1.3} header bold style={styles.rowGroupCell}>
                  {mewqeHeaderLabel}
                </Cell>
                <View style={{ flex: 4 }}>
                  {houseLabel ? (
                    <View style={[styles.row, styles.rowBorderBottom]}>
                      <Cell flex={4} header bold last>
                        {houseLabel}
                      </Cell>
                    </View>
                  ) : null}
                  <SubHeaderRow last />
                </View>
              </>
            ) : null}
          </View>

          {/* Data rows */}
          {rows.map((row, i) => (
            <View key={i} style={[styles.row, i !== rows.length - 1 && styles.rowBorderBottom]}>
              {hasMedeb ? (
                <>
                  <Cell flex={1.3} bold>
                    {row.medeb}
                  </Cell>
                  <View style={{ flex: 4 }}>
                    <QuadRow values={row.tekebali} />
                  </View>
                </>
              ) : null}
              {hasMewqe ? (
                <>
                  <Cell flex={1.3}>{row.mewqe}</Cell>
                  <View style={{ flex: 4 }} testID="bet-col">
                    {row.bet.map((entry, j) => (
                      <QuadRow key={j} values={entry} borderBottom={j !== row.bet.length - 1} />
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.xl },
  title: {
    fontFamily: fontFamily.latinSemiBold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  scrollContent: { flexGrow: 1 },
  table: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: colors.borderInk,
    borderRadius: radii.md,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  quadRow: { flexGrow: 1 },
  rowBorderBottom: {
    borderBottomWidth: 1,
    borderColor: colors.borderInk,
  },
  rowGroupCell: {
    alignSelf: "stretch",
  },
  cell: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  cellHeader: {
    backgroundColor: colors.surfaceMuted,
  },
  cellBorderRight: {
    borderRightWidth: 1,
    borderColor: colors.borderInk,
  },
  cellText: {
    fontFamily: fontFamily.ethiopicRegular,
    fontSize: 14,
    color: colors.textPrimary,
    textAlign: "center",
  },
  cellTextSmall: { fontSize: 12 },
  tableNarrow: { width: "100%" },
  cellTextBold: {
    fontFamily: fontFamily.ethiopicBold,
  },
  cellTextHeader: {
    fontFamily: fontFamily.ethiopicBold,
    color: colors.primaryDark,
  },
});
