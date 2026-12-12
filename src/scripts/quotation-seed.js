/**
 * Rayan Group — Commercial Proposal / Quotation seed data
 *
 * The quotation register starts from serial 45038 (RFQ-REC-RG-45038).
 * The first record mirrors the approved A&M Ads LLC commercial proposal
 * format (4 pages: cover letter, tender summary, schedule of prices,
 * contract clauses) so the section is usable immediately.
 */

export const QUOTATION_START_NUMBER = 45038;
export const QUOTATION_PREFIX = 'RFQ-REC-RG-';

export const DEFAULT_PAYMENT_TERMS = `50% Advance Payment upon receipt of the confirmed LPO, prior to commencement of work.
40% Progressive Payment upon completion of the next 40% of the work.
10% Final Payment upon 100% completion of the work within 15 Days from the date of completion.`;

export const DEFAULT_CONTRACT_CLAUSES = [
  {
    no: 1,
    title: 'Scope of Work',
    body: `The contractor’s scope of work is strictly confined to the items explicitly listed in the BOQ, and no additional work shall be included unless otherwise agreed in Writing`
  },
  {
    no: 2,
    title: 'Site Access and Utilities',
    body: `The Main Contractor shall ensure timely and uninterrupted access to the worksite for the Subcontractor’s personnel, machinery, and vehicles. Provision of Engineering drawings, Site office, rest rooms, storage area, work permits, LOAs, NOCs and site-related facilities, power and water (unless explicitly excluded in writing).`
  },
  {
    no: 3,
    title: 'Work Approvals and Inspections',
    body: `All work inspections must be carried out within 24 hours of written notification. If not, work shall be deemed accepted. Delays in inspection or approval entitle the Subcontractor to time and cost compensation. The Main Contractor shall obtain all necessary third-party or client approvals to avoid disruption.`
  },
  {
    no: 4,
    title: 'Compensation for Site Unavailability',
    body: `Standby charges apply if the site is not available as planned:
- AED 200 per laborer/day
- AED 350 per Operator/day
- AED 450 per Engineer/day
- AED 100 per hand machine tools/day
- AED 1500 per Excavator/JCB/day
- AED 2000 per Trailer/day
- AED 1800 per Hiab/day
- AED 900 per Pickup/day
- Any other equipment, standby charges will be agreed upon.
Charges commence after 48 hours' written notice of site inaccessibility.`
  },
  {
    no: 5,
    title: 'Payment Terms',
    body: DEFAULT_PAYMENT_TERMS
  },
  {
    no: 6,
    title: 'Non-Payment by Client',
    body: `The Subcontractor’s right to payment shall not be contingent on receipt of payment by the Main Contractor from the Client or Employer. Back-to-Back', 'Pay-when-paid' or 'pay-if-paid' provisions are expressly rejected and shall not apply.`
  },
  {
    no: 7,
    title: 'Variations and Change Orders',
    body: `Only written and signed Variation Orders are valid. Verbal instructions will not be honored. Approved variations entitle the Subcontractor to additional time and/or compensation.`
  },
  {
    no: 8,
    title: 'Delays and Extensions of Time',
    body: `The Subcontractor shall be granted extensions and/or cost adjustments for any delay outside its control, including late instructions, approvals, or obstructions.`
  },
  {
    no: 9,
    title: 'Back charges or Deductions',
    body: `No deductions or back charges shall be made from the Subcontractor's payments unless:
1. Written notice is given within 2 working days.
2. The amount is agreed in writing.`
  },
  {
    no: 10,
    title: 'Ownership of Equipment and Materials',
    body: `All equipment, tools, and materials supplied by the Subcontractor remain their sole property unless expressly purchased. Unauthorized use by others is prohibited.`
  },
  {
    no: 11,
    title: 'Quality Assurance and Defects',
    body: `Work shall comply with industry standards and specifications. Defects due to unclear design, delayed instructions, or supplied materials by others are not the Subcontractor’s responsibility.`
  },
  {
    no: 12,
    title: 'Health, Safety & Environmental Compliance',
    body: `The Subcontractor shall follow UAE/ADNOC HSE regulations. The Subcontractor is not liable for delays due to unsafe conditions caused by others. Additional medical tests, such as ADNOC, COVID-19 testing, are not included in the quoted price and must be arranged and covered by the main contractor/client.`
  },
  {
    no: 13,
    title: 'Validity',
    body: `This quotation is valid for 30 days, Unit rates firm for 60days from Project award`
  },
  {
    no: 14,
    title: 'Dispute Resolution',
    body: `Disputes shall first be resolved amicably, failing which they shall be referred to binding arbitration under UAE law and applicable arbitration rules (e.g., ADCCAC-Abu Dhabi).`
  },
  {
    no: 15,
    title: 'Force Majeure',
    body: `Delays caused by events beyond control (e.g., natural disasters, Pandemic, government acts, war, severe weather) shall not be deemed as defaults.`
  },
  {
    no: 16,
    title: 'Confidentiality and non-solicitation',
    body: `All commercial and technical information is confidential. The Main Contractor shall not solicit or hire the Subcontractor’s staff without consent.`
  },
  {
    no: 17,
    title: 'Final Account and Close-Out',
    body: `Final Account to be submitted within 7 days of completion and settled within 14 days. No new claims after settlement unless due to fraud or concealed defect.`
  },
  {
    no: 18,
    title: 'Entire Agreement',
    body: `These Terms, the quotation, and any appendices constitute the full agreement and override prior discussions.`
  }
];

export function getNextQuotationNumber(quotations) {
  let maxNum = QUOTATION_START_NUMBER - 1;
  (Array.isArray(quotations) ? quotations : []).forEach(q => {
    if (!q) return;
    const candidates = [q.quote_no, q.quotation_no, q.ref_no, q.reference_no];
    for (const value of candidates) {
      if (!value) continue;
      const matches = String(value).match(/\d+/g);
      if (!matches || !matches.length) continue;
      const n = parseInt(matches[matches.length - 1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
      break;
    }
  });
  return maxNum + 1;
}

export function buildQuotationSeed() {
  const quotationNo = `${QUOTATION_PREFIX}${QUOTATION_START_NUMBER}`;
  return {
    id: `quo-${QUOTATION_START_NUMBER}`,
    quotation_no: quotationNo,
    quote_no: String(QUOTATION_START_NUMBER),
    ref_no: quotationNo,
    revision: 0,
    date: '2026-12-12',
    status: 'Issued',

    // Page 1 — Client / reference block
    client_name: 'M/S A&M ADS LLC',
    location: 'Abu Dhabi',
    project_name: "PROJECT: PARKER'S @ LULU, ABU DHABI.",
    project_short: "Parker's @ Lulu",
    contact_person: 'Mr. Ess kay',
    contact_mobile: '0509767537',
    contact_email: 'esskay@aandmads.com',

    // Page 1 — cover letter text
    letter_intro: 'We thank you for giving us an opportunity for the above-mentioned project, based on provided details, and instruction. We are pleased to submit our proposal for',
    letter_offer_line: 'Please find below our offer for your kind information, review and confirmation.',
    letter_closing: 'We hope our offer will meet your requirement and looking forward for your valuable work order. In the meantime, please feel free to contact undersigned for any further clarification or information.',
    letter_signoff: 'Sincerely,',

    // Page 2 — Tender details
    tender_title: '-',
    tender_reference_number: '-',
    tender_client_name: 'M/S A&M ADS LLC',
    tender_project_name: "Parker's @ Lulu",
    tender_location: 'Abu Dhabi',
    tender_submission_date: '2026-12-12',

    // Page 2 — Bidder details
    bidder_company_name: 'RAYAN ENGINEERING AND CONTRACTING- LLC-SPC',
    bidder_trade_license: 'CN-4623520',
    bidder_vat_number: '104937380400003',
    bidder_contact_person: 'Eng Bakhteyar Alam',
    bidder_designation: 'Project Manager',
    bidder_contact_number: '+971-25654497',
    bidder_email: 'info@rayan-group.com',

    // Page 2 — Submission summary
    validity_period: '15 Days from the date of submission',
    payment_terms: DEFAULT_PAYMENT_TERMS,
    declaration: 'We hereby submit our offer in response to the above-mentioned tender and confirm our compliance with all technical and commercial terms and conditions stated in the Tender Documents.',
    signatory_name: 'Arshad Alam Shaikh',
    signatory_designation: 'Chief Executive Officer',
    signatory_date: '2026-12-12',

    // Page 3 — Schedule of prices
    items: [
      {
        srl: '1',
        catalog_name: '600 × 600 mm Aluminium Ceiling Tiles with GI T-Channel',
        description: 'Supply and installation of 600 × 600 mm aluminium ceiling tiles, including complete GI T-channel.',
        scope: 'Supply and installation, including necessary accessories.',
        location: 'BOH / Kitchen Area.',
        unit: 'Sqm',
        length: 0,
        width: 0,
        auto_sqm: false,
        qty: 50,
        rate: 130
      },
      {
        srl: '2',
        catalog_name: '12.5 mm FR Gypsum Board Ceiling',
        description: 'Supply and installation of 12.5 mm FR Gypsum board ceiling, including complete GI suspended ceiling channel framework,',
        scope: 'Supply and installation, including necessary framework, jointing, finishing and accessories.',
        location: 'FOH Area.',
        unit: 'Sqm',
        length: 0,
        width: 0,
        auto_sqm: false,
        qty: 140,
        rate: 120
      },
      {
        srl: '3',
        catalog_name: '12.5 mm MR Cement Board Partition',
        description: 'Supply and installation of 12.5 mm MR Cement board partition, including complete GI track and channel framework and necessary supports,',
        scope: 'Supply and installation, including framework, boards, jointing and necessary accessories.',
        location: 'BOH Area.',
        unit: 'Sqm',
        length: 0,
        width: 0,
        auto_sqm: false,
        qty: 178,
        rate: 210
      },
      {
        srl: '4',
        catalog_name: '12.5 mm MR Cement Board Partition',
        description: 'Supply and installation of 12.5 mm MR Cement board partition, including complete GI track and channel framework,',
        scope: 'Supply and installation, including framework, boards, jointing and necessary accessories.',
        location: 'FOH Area.',
        unit: 'Sqm',
        length: 0,
        width: 0,
        auto_sqm: false,
        qty: 36.55,
        rate: 210
      }
    ],
    adjustment: 0,
    vat_rate: 5,
    contact_note: 'If you have any questions concerning this quotation,\nMr. Arshad Alam Shaikh:\n+971-25654497 or info@rayan-group.com',

    // Page 4 — Contract clauses
    contract_clauses: JSON.parse(JSON.stringify(DEFAULT_CONTRACT_CLAUSES)),
    company_footer_name: 'RAYAN GROUP',
    company_footer_tagline: 'ENEGINEERING | ENERGY | CONSTRUCTION',

    include_stamp: true,
    include_signature: true,
    created_at: '2026-12-12T00:00:00.000Z',
    updated_at: '2026-12-12T00:00:00.000Z'
  };
}
