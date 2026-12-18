import path from 'node:path';
import type { ReactElement } from 'react';
import {
  Document,
  Font,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
  type DocumentProps,
} from '@react-pdf/renderer';
import type { DisputePackInput } from '@/contracts';
import {
  ADMINISTRATIVE_DISCLAIMER,
  buildDisputeLetterContent,
  formatNaira,
} from '@/lib/domain';

export interface EmbeddedBillImage {
  readonly data: Buffer;
  readonly format: 'jpg' | 'png';
}

export interface DisputePackDocumentProps {
  readonly input: DisputePackInput;
  readonly billImage?: EmbeddedBillImage | null;
  readonly now?: Date;
}

let fontsRegistered = false;

export function registerPdfFonts(): void {
  if (fontsRegistered) {
    return;
  }
  const fontsDir = path.join(process.cwd(), 'src', 'lib', 'pdf', 'fonts');
  Font.register({
    family: 'NotoSans',
    fonts: [
      {
        src: path.join(fontsDir, 'NotoSans-Regular.ttf'),
        fontWeight: 400,
      },
      {
        src: path.join(fontsDir, 'NotoSans-Bold.ttf'),
        fontWeight: 700,
      },
    ],
  });
  fontsRegistered = true;
}

const COLORS = {
  forest: '#0B5D41',
  forestSoft: '#ECFDF5',
  ink: '#11181C',
  muted: '#4B5563',
  alabaster: '#F7F6F2',
  hairline: '#E2DFD7',
  ochre: '#9A5208',
  ochreSoft: '#FFFBEB',
  danger: '#991B1B',
  dangerSoft: '#FEF2F2',
  white: '#FFFFFF',
} as const;

const styles = StyleSheet.create({
  page: {
    fontFamily: 'NotoSans',
    fontSize: 9.5,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
    paddingTop: 32,
    paddingHorizontal: 36,
    paddingBottom: 74,
    lineHeight: 1.4,
  },
  headerBar: {
    backgroundColor: COLORS.forest,
    color: COLORS.white,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 4,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerBrand: {
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 0.4,
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 8.5,
    color: '#D1FAE5',
    marginTop: 2,
  },
  headerMetaRight: {
    alignItems: 'flex-end',
  },
  headerRef: {
    fontSize: 8.5,
    fontWeight: 700,
    color: COLORS.white,
  },
  headerDate: {
    fontSize: 8,
    color: '#D1FAE5',
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  metaBox: {
    flex: 1,
    backgroundColor: COLORS.alabaster,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 4,
    padding: 9,
  },
  metaHeading: {
    fontSize: 7.5,
    fontWeight: 700,
    color: COLORS.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  metaLineBold: {
    fontSize: 9,
    fontWeight: 700,
    color: COLORS.ink,
    marginBottom: 2,
  },
  metaLine: {
    fontSize: 8.3,
    color: COLORS.muted,
    marginBottom: 1.5,
  },
  subjectBand: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.forest,
    backgroundColor: COLORS.alabaster,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  subjectText: {
    fontSize: 9.5,
    fontWeight: 700,
    color: COLORS.ink,
  },
  paragraph: {
    fontSize: 9,
    color: COLORS.ink,
    marginBottom: 7,
  },
  sectionTitle: {
    fontSize: 9.5,
    fontWeight: 700,
    color: COLORS.forest,
    marginTop: 8,
    marginBottom: 5,
    paddingBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  table: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 3,
    marginBottom: 10,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.forest,
    color: COLORS.white,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  tableHeaderCell: {
    fontSize: 8,
    fontWeight: 700,
    color: COLORS.white,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    backgroundColor: COLORS.white,
  },
  tableRowFlagged: {
    backgroundColor: COLORS.dangerSoft,
  },
  tableRowTotal: {
    backgroundColor: COLORS.alabaster,
  },
  colLabel: {
    flex: 2.3,
    paddingRight: 6,
  },
  colFormula: {
    flex: 2.1,
    paddingRight: 6,
  },
  colAmount: {
    flex: 1.3,
    textAlign: 'right',
  },
  cellText: {
    fontSize: 8.4,
    color: COLORS.ink,
  },
  cellTextMuted: {
    fontSize: 8,
    color: COLORS.muted,
  },
  cellTextBold: {
    fontSize: 8.5,
    fontWeight: 700,
    color: COLORS.ink,
  },
  cellTextDanger: {
    fontSize: 8.5,
    fontWeight: 700,
    color: COLORS.danger,
  },
  remedyRow: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingRight: 4,
  },
  remedyIndex: {
    width: 16,
    fontSize: 8.8,
    fontWeight: 700,
    color: COLORS.forest,
  },
  remedyBody: {
    flex: 1,
    fontSize: 8.8,
    color: COLORS.ink,
  },
  citationsBox: {
    backgroundColor: COLORS.ochreSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 4,
    padding: 8,
    marginTop: 6,
    marginBottom: 10,
  },
  citationsTitle: {
    fontSize: 8,
    fontWeight: 700,
    color: COLORS.ochre,
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  citationsText: {
    fontSize: 8,
    color: COLORS.ink,
  },
  signOffBox: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  signOffLine: {
    fontSize: 8.8,
    color: COLORS.ink,
    marginBottom: 1.5,
  },
  appendixFrame: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.alabaster,
    borderRadius: 4,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  appendixImage: {
    maxWidth: 495,
    maxHeight: 500,
    objectFit: 'contain',
  },
  appendixCaption: {
    fontSize: 8.2,
    color: COLORS.muted,
    marginTop: 6,
  },
  appendixNoticeBox: {
    borderWidth: 1,
    borderColor: COLORS.forest,
    backgroundColor: COLORS.forestSoft,
    borderRadius: 4,
    padding: 14,
    marginTop: 10,
  },
  appendixNoticeTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: COLORS.forest,
    marginBottom: 6,
  },
  appendixNoticeText: {
    fontSize: 9,
    color: COLORS.ink,
    marginBottom: 5,
  },
  footer: {
    position: 'absolute',
    bottom: 22,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  footerDisclaimer: {
    flex: 1,
    fontSize: 7,
    color: COLORS.muted,
    lineHeight: 1.3,
  },
  footerPageNum: {
    fontSize: 7.5,
    fontWeight: 700,
    color: COLORS.forest,
    textAlign: 'right',
    width: 62,
  },
});

export function DisputePackDocument({
  input,
  billImage,
  now,
}: DisputePackDocumentProps): ReactElement<DocumentProps> {
  registerPdfFonts();
  const letter = buildDisputeLetterContent(input, now);
  const showAppendixPage = Boolean(billImage) || input.uploadedDocumentType === 'pdf_statement';

  return (
    <Document
      title={`BandWatch AI Dispute Pack — ${letter.referenceId}`}
      author="BandWatch AI"
      subject={letter.subject}
      creator="BandWatch AI"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar}>
          <View>
            <Text style={styles.headerBrand}>BANDWATCH AI — OFFICIAL DISPUTE PACK</Text>
            <Text style={styles.headerSubtitle}>
              {input.stage === 1
                ? 'Stage 1 Formal Consumer Complaint (DisCo Customer Complaints Unit)'
                : 'Stage 2 Regulatory Escalation Pack (NERC / State Electricity Regulator)'}
            </Text>
          </View>
          <View style={styles.headerMetaRight}>
            <Text style={styles.headerRef}>Ref: {letter.referenceId}</Text>
            <Text style={styles.headerDate}>Date (WAT): {letter.dateWat}</Text>
          </View>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaBox}>
            <Text style={styles.metaHeading}>Addressed To</Text>
            <Text style={styles.metaLineBold}>
              {letter.recipient.authorityName}
              {letter.recipient.acronym ? ` (${letter.recipient.acronym})` : ''}
            </Text>
            <Text style={styles.metaLine}>Jurisdiction: {letter.recipient.state}</Text>
            {letter.recipient.email ? (
              <Text style={styles.metaLine}>Email: {letter.recipient.email}</Text>
            ) : null}
            {letter.recipient.phone ? (
              <Text style={styles.metaLine}>Phone: {letter.recipient.phone}</Text>
            ) : null}
            {letter.recipient.address ? (
              <Text style={styles.metaLine}>Address: {letter.recipient.address}</Text>
            ) : null}
          </View>

          <View style={styles.metaBox}>
            <Text style={styles.metaHeading}>Consumer Particulars</Text>
            <Text style={styles.metaLineBold}>{input.consumerName}</Text>
            <Text style={styles.metaLine}>Contact: {input.consumerContact}</Text>
            <Text style={styles.metaLine}>
              Account / Meter: {input.accountOrMeterNumber?.trim() || 'As shown on bill'}
            </Text>
            <Text style={styles.metaLine}>
              Address: {input.serviceAddress?.trim() || `${input.state}, Nigeria`}
            </Text>
            {input.stage === 2 && input.stage1TicketNumber?.trim() ? (
              <Text style={styles.metaLine}>
                Stage 1 Ticket: {input.stage1TicketNumber.trim()}
                {input.stage1SubmittedDate?.trim()
                  ? ` (${input.stage1SubmittedDate.trim()})`
                  : ''}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.subjectBand}>
          <Text style={styles.subjectText}>SUBJECT: {letter.subject}</Text>
        </View>

        <Text style={styles.paragraph}>{letter.salutation}</Text>
        <Text style={styles.paragraph}>{letter.openingParagraph}</Text>

        <Text style={styles.sectionTitle}>Itemized Naira (₦) Audit Ledger</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colLabel]}>Item / Basis</Text>
            <Text style={[styles.tableHeaderCell, styles.colFormula]}>Formula / Units</Text>
            <Text style={[styles.tableHeaderCell, styles.colAmount]}>Amount (₦)</Text>
          </View>
          {input.verdict.mathBreakdown.map((row, index) => (
            <View
              key={`${row.label}-${index}`}
              style={[
                styles.tableRow,
                row.isFlagged ? styles.tableRowFlagged : {},
                row.isTotal ? styles.tableRowTotal : {},
              ]}
            >
              <Text
                style={[
                  row.isTotal || row.isFlagged ? styles.cellTextBold : styles.cellText,
                  styles.colLabel,
                ]}
              >
                {row.label}
              </Text>
              <Text style={[styles.cellTextMuted, styles.colFormula]}>
                {[row.formula, row.unitDetail].filter(Boolean).join(' · ') || '—'}
              </Text>
              <Text
                style={[
                  row.isFlagged
                    ? styles.cellTextDanger
                    : row.isTotal
                      ? styles.cellTextBold
                      : styles.cellText,
                  styles.colAmount,
                ]}
              >
                {row.amountNaira !== null ? formatNaira(row.amountNaira) : '—'}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Audit Findings & Supporting Facts</Text>
        {letter.factsParagraphs.map((fact, index) => (
          <Text key={`fact-${index}`} style={styles.paragraph}>
            {fact}
          </Text>
        ))}

        <Text style={styles.sectionTitle}>Specific Remedies Requested</Text>
        {letter.remediesRequested.map((remedy, index) => (
          <View key={`remedy-${index}`} style={styles.remedyRow}>
            <Text style={styles.remedyIndex}>{index + 1}.</Text>
            <Text style={styles.remedyBody}>{remedy}</Text>
          </View>
        ))}

        <View style={styles.citationsBox}>
          <Text style={styles.citationsTitle}>Regulatory Authorities Cited</Text>
          <Text style={styles.citationsText}>
            {input.verdict.regulatoryCitations.join(' • ')}
          </Text>
        </View>

        <Text style={styles.paragraph}>{letter.closingParagraph}</Text>

        <View style={styles.signOffBox}>
          {letter.signOff.split('\n').map((line, index) => (
            <Text key={`sign-${index}`} style={styles.signOffLine}>
              {line}
            </Text>
          ))}
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerDisclaimer}>{ADMINISTRATIVE_DISCLAIMER}</Text>
          <Text
            style={styles.footerPageNum}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>

      {showAppendixPage ? (
        <Page size="A4" style={styles.page}>
          <View style={styles.headerBar}>
            <View>
              <Text style={styles.headerBrand}>APPENDIX A — SUBMITTED BILLING EVIDENCE</Text>
              <Text style={styles.headerSubtitle}>
                Supporting Consumer Statement / Prepaid Receipt Copy
              </Text>
            </View>
            <View style={styles.headerMetaRight}>
              <Text style={styles.headerRef}>Ref: {letter.referenceId}</Text>
              <Text style={styles.headerDate}>Date (WAT): {letter.dateWat}</Text>
            </View>
          </View>

          {billImage ? (
            <View>
              <Text style={styles.paragraph}>
                Attached below is the consumer-supplied copy of the disputed electricity bill or
                prepaid vending receipt referenced in this complaint
                {input.uploadedFileName ? ` (${input.uploadedFileName})` : ''}.
              </Text>
              <View style={styles.appendixFrame}>
                <PdfImage src={billImage} style={styles.appendixImage} />
                <Text style={styles.appendixCaption}>
                  Privacy Notice: Embedded transiently in memory during PDF assembly. BandWatch AI
                  does not store uploaded bill images or consumer contact details.
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.appendixNoticeBox}>
              <Text style={styles.appendixNoticeTitle}>
                Original PDF Electricity Statement — Attach Alongside This Pack
              </Text>
              <Text style={styles.appendixNoticeText}>
                The consumer uploaded an original PDF electricity statement
                {input.uploadedFileName ? ` (${input.uploadedFileName})` : ''} for audit extraction.
                To preserve full document legibility and digital signatures without re-rasterizing
                the original PDF, please attach that original PDF file directly alongside this
                BandWatch AI Official Dispute Pack when emailing or submitting to{' '}
                {letter.recipient.authorityName}.
              </Text>
              <Text style={styles.appendixNoticeText}>
                Dispute Reference: {letter.referenceId} | Consumer: {input.consumerName} | Account
                / Meter: {input.accountOrMeterNumber?.trim() || 'As printed on PDF statement'}
              </Text>
            </View>
          )}

          <View style={styles.footer} fixed>
            <Text style={styles.footerDisclaimer}>{ADMINISTRATIVE_DISCLAIMER}</Text>
            <Text
              style={styles.footerPageNum}
              render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
            />
          </View>
        </Page>
      ) : null}
    </Document>
  );
}
