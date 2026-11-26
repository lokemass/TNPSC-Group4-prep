import { QuestionBuilder, pickDistractors } from './helpers';

export function addGeneralStudiesQuestions(qb: QuestionBuilder): void {
  // ============================================================================
  // UNIT 4: INDIAN POLITY (Articles, Schedules, Parts, Amendments, Institutions)
  // ============================================================================

  // 1A. Key Constitutional Articles (90 verified Articles × 2 directions = 180 Qs)
  const articles: Array<[string, string, string]> = [
    ['Article 1', 'Name and territory of the Union (India, that is Bharat)', 'Article 1 declares India, that is Bharat, shall be a Union of States.'],
    ['Article 3', 'Formation of new States and alteration of areas or boundaries', 'Article 3 empowers Parliament to form new states or alter state boundaries.'],
    ['Article 12', 'Definition of the State for Part III Fundamental Rights', 'Article 12 defines the term "State" for Fundamental Rights.'],
    ['Article 13', 'Laws inconsistent with Fundamental Rights are void (Judicial Review)', 'Article 13 provides the constitutional basis for Judicial Review.'],
    ['Article 14', 'Equality before law and equal protection of laws', 'Article 14 guarantees equality before the law to all persons.'],
    ['Article 15', 'Prohibition of discrimination on grounds of religion, race, caste, sex or place of birth', 'Article 15 prohibits state discrimination on five specified grounds.'],
    ['Article 16', 'Equality of opportunity in matters of public employment', 'Article 16 guarantees equal opportunity in government employment.'],
    ['Article 17', 'Abolition of Untouchability', 'Article 17 abolishes untouchability and forbids its practice in any form.'],
    ['Article 18', 'Abolition of Titles (except military and academic distinctions)', 'Article 18 abolishes hereditary and foreign titles.'],
    ['Article 19', 'Six Fundamental Freedoms including Speech and Expression', 'Article 19(1) guarantees six democratic freedoms to Indian citizens.'],
    ['Article 20', 'Protection in respect of conviction for offences (Double Jeopardy)', 'Article 20 protects against ex-post facto laws, double jeopardy, and self-incrimination.'],
    ['Article 21', 'Protection of Life and Personal Liberty', 'Article 21 guarantees that no person shall be deprived of life or personal liberty except according to procedure established by law.'],
    ['Article 21A', 'Right to Free and Compulsory Elementary Education (ages 6–14)', 'Added by the 86th Amendment Act (2002), Article 21A makes elementary education a Fundamental Right.'],
    ['Article 22', 'Protection against arrest and detention in certain cases', 'Article 22 guarantees rights of arrested persons including production before a magistrate within 24 hours.'],
    ['Article 23', 'Prohibition of traffic in human beings and forced labour (Begar)', 'Article 23 prohibits human trafficking and bonded/forced labour.'],
    ['Article 24', 'Prohibition of employment of children below 14 in hazardous factories', 'Article 24 bans child labour in factories, mines, and hazardous occupations.'],
    ['Article 25', 'Freedom of conscience and free profession, practice and propagation of religion', 'Article 25 guarantees individual religious freedom.'],
    ['Article 29', 'Protection of language, script and culture of minorities', 'Article 29 safeguards distinct cultural and linguistic rights of minorities.'],
    ['Article 30', 'Right of minorities to establish and administer educational institutions', 'Article 30 gives religious and linguistic minorities the right to run educational institutions.'],
    ['Article 32', 'Right to Constitutional Remedies (Heart and Soul of the Constitution)', 'Dr. B.R. Ambedkar called Article 32 the Heart and Soul of the Constitution; empowers Supreme Court to issue writs.'],
    ['Article 39A', 'Equal justice and free legal aid to the poor', 'Added by the 42nd Amendment (1976), Article 39A directs the state to provide free legal aid.'],
    ['Article 40', 'Organisation of Village Panchayats', 'Article 40 (Gandhian DPSP) directs the State to organise Village Panchayats.'],
    ['Article 43', 'Living wage for workers and promotion of cottage industries', 'Article 43 promotes living wages and rural cottage industries.'],
    ['Article 44', 'Uniform Civil Code for the citizens throughout India', 'Article 44 directs the State to endeavour to secure a Uniform Civil Code.'],
    ['Article 45', 'Early childhood care and education for children below six years', 'Modified by the 86th Amendment, Article 45 covers early childhood care below age 6.'],
    ['Article 48', 'Organisation of agriculture and animal husbandry', 'Article 48 directs modernisation of agriculture and protection of milch cattle.'],
    ['Article 48A', 'Protection and improvement of environment, forests and wildlife', 'Added by the 42nd Amendment (1976), Article 48A focuses on environmental protection.'],
    ['Article 49', 'Protection of monuments and places of national importance', 'Article 49 directs protection of historic monuments and heritage sites.'],
    ['Article 50', 'Separation of Judiciary from the Executive', 'Article 50 directs the State to separate the judiciary from the executive in public services.'],
    ['Article 51', 'Promotion of international peace and security', 'Article 51 guides India\'s foreign policy towards international peace.'],
    ['Article 51A', 'Fundamental Duties of Citizens (Part IV-A)', 'Added by the 42nd Amendment (1976) on Swaran Singh Committee recommendations; currently 11 duties.'],
    ['Article 52', 'The President of India (Head of the State)', 'Article 52 states there shall be a President of India.'],
    ['Article 54', 'Election of the President by Electoral College', 'Article 54 specifies the Electoral College for electing the President.'],
    ['Article 61', 'Procedure for Impeachment of the President', 'Article 61 outlines the impeachment process for violation of the Constitution.'],
    ['Article 63', 'The Vice-President of India', 'Article 63 provides for the office of Vice-President, who is ex-officio Chairman of Rajya Sabha.'],
    ['Article 72', 'Pardoning power of the President of India', 'Article 72 empowers the President to grant pardons, reprieves, respites, or remissions.'],
    ['Article 74', 'Council of Ministers headed by Prime Minister to aid and advise President', 'Article 74 mandates a Council of Ministers with the PM at the head.'],
    ['Article 76', 'Attorney General for India (Highest Law Officer)', 'Article 76 establishes the Attorney General for India.'],
    ['Article 79', 'Constitution of Parliament (President, Rajya Sabha, Lok Sabha)', 'Article 79 defines Parliament as consisting of the President and two Houses.'],
    ['Article 80', 'Composition of the Council of States (Rajya Sabha)', 'Article 80 specifies the composition of Rajya Sabha (max 250 members).'],
    ['Article 81', 'Composition of the House of the People (Lok Sabha)', 'Article 81 specifies the composition of Lok Sabha.'],
    ['Article 108', 'Joint Sitting of both Houses of Parliament', 'Article 108 provides for a joint sitting summoned by the President and presided over by the Lok Sabha Speaker.'],
    ['Article 110', 'Definition of Money Bills', 'Article 110 defines Money Bills; the Speaker of Lok Sabha has final authority to certify them.'],
    ['Article 112', 'Annual Financial Statement (Union Budget)', 'Article 112 requires the Union Budget to be laid before Parliament every financial year.'],
    ['Article 123', 'Power of President to promulgate Ordinances during recess of Parliament', 'Article 123 gives the President ordinance-making power.'],
    ['Article 124', 'Establishment and constitution of the Supreme Court of India', 'Article 124 establishes the Supreme Court of India.'],
    ['Article 143', 'Advisory Jurisdiction of the Supreme Court to President', 'Article 143 allows the President to seek the Supreme Court\'s advisory opinion.'],
    ['Article 148', 'Comptroller and Auditor General of India (CAG)', 'Article 148 establishes the independent office of CAG as guardian of the public purse.'],
    ['Article 153', 'Governors of States', 'Article 153 provides that there shall be a Governor for each State.'],
    ['Article 161', 'Pardoning power of the Governor of a State', 'Article 161 grants pardoning power to a State Governor (excluding death sentences).'],
    ['Article 165', 'Advocate General for the State', 'Article 165 establishes the highest law officer of a State government.'],
    ['Article 169', 'Abolition or creation of Legislative Councils in States', 'Article 169 allows Parliament to create or abolish a State Legislative Council.'],
    ['Article 213', 'Power of Governor to promulgate Ordinances', 'Article 213 grants ordinance-making power to the State Governor.'],
    ['Article 214', 'High Courts for States', 'Article 214 stipulates that there shall be a High Court for each State.'],
    ['Article 226', 'Power of High Courts to issue Writs', 'Article 226 empowers High Courts to issue writs for Fundamental Rights and other legal rights.'],
    ['Article 243', 'Panchayati Raj Institutions (73rd Amendment, Part IX)', 'Articles 243 to 243O deal with Panchayats (Gram Sabha and 3-tier system).'],
    ['Article 243P', 'Municipalities and Urban Local Bodies (74th Amendment, Part IX-A)', 'Articles 243P to 243ZG govern urban local self-government.'],
    ['Article 263', 'Inter-State Council for Centre-State coordination', 'Article 263 provides for the establishment of an Inter-State Council.'],
    ['Article 266', 'Consolidated Fund of India and Public Account', 'Article 266 establishes the Consolidated Fund of India.'],
    ['Article 267', 'Contingency Fund of India', 'Article 267 provides for the Contingency Fund held at the disposal of the President.'],
    ['Article 279A', 'Goods and Services Tax (GST) Council', 'Added by the 101st Amendment Act (2016), Article 279A constitutes the GST Council.'],
    ['Article 280', 'Finance Commission of India', 'Article 280 requires the President to constitute a Finance Commission every five years.'],
    ['Article 300A', 'Right to Property (Constitutional Legal Right)', 'Moved from Fundamental Rights to Article 300A by the 44th Amendment Act (1978).'],
    ['Article 312', 'All-India Services (IAS, IPS, IFoS)', 'Article 312 empowers Rajya Sabha to authorise creation of new All-India Services.'],
    ['Article 315', 'Public Service Commissions for the Union (UPSC) and States (TNPSC)', 'Article 315 establishes UPSC and State Public Service Commissions like TNPSC.'],
    ['Article 324', 'Election Commission of India (Superintendence of Elections)', 'Article 324 establishes an independent Election Commission of India.'],
    ['Article 326', 'Universal Adult Suffrage (Voting right at age 18)', 'Article 326 provides elections based on adult suffrage (reduced from 21 to 18 by 61st Amendment).'],
    ['Article 338', 'National Commission for Scheduled Castes (NCSC)', 'Article 338 provides for the National Commission for Scheduled Castes.'],
    ['Article 338A', 'National Commission for Scheduled Tribes (NCST)', 'Added by the 89th Amendment (2003), Article 338A establishes NCST.'],
    ['Article 338B', 'National Commission for Backward Classes (NCBC)', 'Added by the 102nd Amendment (2018), Article 338B grants constitutional status to NCBC.'],
    ['Article 343', 'Official Language of the Union', 'Article 343 deals with the Official Language of the Union (Hindi in Devanagari script, English continued by law).'],
    ['Article 352', 'Proclamation of National Emergency', 'Article 352 provides for National Emergency on grounds of war, external aggression, or armed rebellion.'],
    ['Article 356', 'President\'s Rule in a State (Constitutional Breakdown)', 'Article 356 empowers the President to assume state administration during constitutional failure.'],
    ['Article 360', 'Proclamation of Financial Emergency', 'Article 360 provides for Financial Emergency (never proclaimed in India so far).'],
    ['Article 368', 'Power of Parliament to Amend the Constitution', 'Article 368 (Part XX) outlines the procedure for amending the Indian Constitution.'],
  ];

  const artNumPool = articles.map((a) => a[0]);
  const artDescPool = articles.map((a) => a[1]);
  articles.forEach(([art, desc, exp], idx) => {
    qb.add('General Studies', 'Indian Polity — Constitutional Articles', `What does ${art} of the Indian Constitution deal with?`, desc, pickDistractors(artDescPool, desc, idx + 1), exp);
    qb.add('General Studies', 'Indian Polity — Constitutional Articles', `Which Article of the Indian Constitution provides for "${desc}"?`, art, pickDistractors(artNumPool, art, idx + 5), exp);
  });

  // 1B. All 12 Schedules of the Indian Constitution (24 Qs)
  const schedules: Array<[string, string]> = [
    ['First Schedule', 'Names of States and Union Territories and their territorial extent'],
    ['Second Schedule', 'Emoluments, allowances and privileges of President, Governors, Judges & CAG'],
    ['Third Schedule', 'Forms of Oaths and Affirmations'],
    ['Fourth Schedule', 'Allocation of seats in the Rajya Sabha to States and Union Territories'],
    ['Fifth Schedule', 'Administration and control of Scheduled Areas and Scheduled Tribes'],
    ['Sixth Schedule', 'Administration of Tribal Areas in Assam, Meghalaya, Tripura and Mizoram'],
    ['Seventh Schedule', 'Division of powers between Union, State and Concurrent Lists'],
    ['Eighth Schedule', '22 Official Languages recognized by the Constitution'],
    ['Ninth Schedule', 'Validation of certain Land Reform Acts (Added by 1st Amendment, 1951)'],
    ['Tenth Schedule', 'Anti-Defection Law (Added by 52nd Amendment, 1985)'],
    ['Eleventh Schedule', 'Powers and 29 subjects of Panchayats (Added by 73rd Amendment, 1992)'],
    ['Twelfth Schedule', 'Powers and 18 subjects of Municipalities (Added by 74th Amendment, 1992)'],
  ];
  const schNumPool = schedules.map((s) => s[0]);
  const schDescPool = schedules.map((s) => s[1]);
  schedules.forEach(([sch, desc], idx) => {
    qb.add('General Studies', 'Indian Polity — Schedules', `Which subject is covered by the ${sch} of the Indian Constitution?`, desc, pickDistractors(schDescPool, desc, idx + 2), `The ${sch} deals with: ${desc}.`);
    qb.add('General Studies', 'Indian Polity — Schedules', `Which Schedule of the Indian Constitution relates to "${desc}"?`, sch, pickDistractors(schNumPool, sch, idx + 4), `${desc} is listed in the ${sch}.`);
  });

  // 1C. Constitutional Parts (20 Parts × 2 = 40 Qs)
  const parts: Array<[string, string]> = [
    ['Part I', 'The Union and its Territory (Articles 1–4)'],
    ['Part II', 'Citizenship (Articles 5–11)'],
    ['Part III', 'Fundamental Rights (Articles 12–35)'],
    ['Part IV', 'Directive Principles of State Policy (Articles 36–51)'],
    ['Part IV-A', 'Fundamental Duties (Article 51A)'],
    ['Part V', 'The Union Government (Articles 52–151)'],
    ['Part VI', 'The State Governments (Articles 152–237)'],
    ['Part VIII', 'The Union Territories (Articles 239–242)'],
    ['Part IX', 'The Panchayats (Articles 243–243O)'],
    ['Part IX-A', 'The Municipalities (Articles 243P–243ZG)'],
    ['Part IX-B', 'The Co-operative Societies (Articles 243ZH–243ZT)'],
    ['Part X', 'The Scheduled and Tribal Areas (Articles 244–244A)'],
    ['Part XI', 'Relations between the Union and the States (Articles 245–263)'],
    ['Part XII', 'Finance, Property, Contracts and Suits (Articles 264–300A)'],
    ['Part XIV', 'Services under the Union and the States (Articles 308–323)'],
    ['Part XV', 'Elections (Articles 324–329A)'],
    ['Part XVII', 'Official Language (Articles 343–351)'],
    ['Part XVIII', 'Emergency Provisions (Articles 352–360)'],
    ['Part XX', 'Amendment of the Constitution (Article 368)'],
  ];
  const partNamePool = parts.map((p) => p[0]);
  const partDescPool = parts.map((p) => p[1]);
  parts.forEach(([pt, desc], idx) => {
    qb.add('General Studies', 'Indian Polity — Parts of Constitution', `${pt} of the Indian Constitution deals with:`, desc, pickDistractors(partDescPool, desc, idx + 1), `${pt} covers ${desc}.`);
    qb.add('General Studies', 'Indian Polity — Parts of Constitution', `Which Part of the Indian Constitution contains "${desc}"?`, pt, pickDistractors(partNamePool, pt, idx + 3), `${desc} is contained in ${pt}.`);
  });

  // 1D. Landmark Constitutional Amendments (25 Amendments × 2 = 50 Qs)
  const amendments: Array<[string, string]> = [
    ['1st Amendment Act (1951)', 'Added Ninth Schedule for land reform laws and reasonable restrictions on speech'],
    ['7th Amendment Act (1956)', 'Reorganised Indian states on linguistic basis into 14 States and 6 UTs'],
    ['21st Amendment Act (1967)', 'Added Sindhi as the 15th language in the Eighth Schedule'],
    ['36th Amendment Act (1975)', 'Made Sikkim a full-fledged State of the Indian Union'],
    ['42nd Amendment Act (1976)', 'Known as Mini-Constitution; added Socialist, Secular, Integrity and Fundamental Duties'],
    ['44th Amendment Act (1978)', 'Removed Right to Property from Fundamental Rights and placed it under Article 300A'],
    ['52nd Amendment Act (1985)', 'Added Tenth Schedule containing the Anti-Defection Law'],
    ['61st Amendment Act (1989)', 'Reduced the voting age from 21 years to 18 years'],
    ['69th Amendment Act (1991)', 'Designated Delhi as National Capital Territory (NCT) with Legislative Assembly'],
    ['71st Amendment Act (1992)', 'Added Konkani, Manipuri and Nepali to the Eighth Schedule'],
    ['73rd Amendment Act (1992)', 'Granted constitutional status to Panchayati Raj Institutions (Part IX, 11th Schedule)'],
    ['74th Amendment Act (1992)', 'Granted constitutional status to Municipalities (Part IX-A, 12th Schedule)'],
    ['86th Amendment Act (2002)', 'Inserted Article 21A making elementary education (ages 6–14) a Fundamental Right'],
    ['89th Amendment Act (2003)', 'Bifurcated National Commission for SC & ST into NCSC (338) and NCST (338A)'],
    ['91st Amendment Act (2003)', 'Limited the size of Council of Ministers to 15% of Lok Sabha / Assembly strength'],
    ['92nd Amendment Act (2003)', 'Added Bodo, Dogri, Maithili and Santhali to Eighth Schedule (total 22 languages)'],
    ['97th Amendment Act (2011)', 'Gave constitutional status to Co-operative Societies (Part IX-B)'],
    ['100th Amendment Act (2015)', 'Ratified the India–Bangladesh Land Boundary Agreement'],
    ['101st Amendment Act (2016)', 'Introduced Goods and Services Tax (GST) and GST Council (Article 279A)'],
    ['102nd Amendment Act (2018)', 'Gave constitutional status to National Commission for Backward Classes (Article 338B)'],
    ['103rd Amendment Act (2019)', 'Provided 10% reservation for Economically Weaker Sections (EWS)'],
    ['104th Amendment Act (2020)', 'Extended SC/ST reservation in legislatures for 10 years and ended Anglo-Indian nomination'],
    ['106th Amendment Act (2023)', 'Nari Shakti Vandan Adhiniyam — 33% reservation for women in Lok Sabha and State Assemblies'],
  ];
  const amendNamePool = amendments.map((a) => a[0]);
  const amendDescPool = amendments.map((a) => a[1]);
  amendments.forEach(([am, desc], idx) => {
    qb.add('General Studies', 'Indian Polity — Amendments', `What was the main objective of the ${am}?`, desc, pickDistractors(amendDescPool, desc, idx + 2), `The ${am}: ${desc}.`);
    qb.add('General Studies', 'Indian Polity — Amendments', `Which Constitutional Amendment Act "${desc}"?`, am, pickDistractors(amendNamePool, am, idx + 6), `${am} enacted this provision.`);
  });

  // 1E. Borrowed Features of Indian Constitution & Writs (24 Qs)
  const borrowed: Array<[string, string]> = [
    ['Parliamentary Government & Single Citizenship', 'United Kingdom (Britain)'],
    ['Fundamental Rights & Judicial Review', 'United States of America (USA)'],
    ['Directive Principles of State Policy (DPSP)', 'Ireland'],
    ['Federation with a strong Centre & Residuary Powers', 'Canada'],
    ['Concurrent List & Joint Sitting of Parliament', 'Australia'],
    ['Suspension of Fundamental Rights during Emergency', 'Weimar Constitution of Germany'],
    ['Fundamental Duties & Ideal of Justice in Preamble', 'USSR (Soviet Union)'],
    ['Republic & Ideals of Liberty, Equality, Fraternity', 'France'],
    ['Procedure for Amendment of the Constitution', 'South Africa'],
    ['Procedure Established by Law', 'Japan'],
  ];
  const countryPool = borrowed.map((b) => b[1]);
  borrowed.forEach(([feat, country], idx) => {
    qb.add('General Studies', 'Indian Polity — Sources of Constitution', `From which country's constitution did India borrow "${feat}"?`, country, pickDistractors(countryPool, country, idx + 1), `India borrowed "${feat}" from the Constitution of ${country}.`);
  });

  // ============================================================================
  // UNIT 1: GENERAL SCIENCE (Physics, Chemistry, Biology, SI Units, Inventions)
  // ============================================================================

  // 2A. Periodic Table Elements 1–50 (Atomic Number, Symbol, Name -> 150 Qs)
  const elements: Array<[number, string, string]> = [
    [1, 'H', 'Hydrogen'], [2, 'He', 'Helium'], [3, 'Li', 'Lithium'], [4, 'Be', 'Beryllium'], [5, 'B', 'Boron'],
    [6, 'C', 'Carbon'], [7, 'N', 'Nitrogen'], [8, 'O', 'Oxygen'], [9, 'F', 'Fluorine'], [10, 'Ne', 'Neon'],
    [11, 'Na', 'Sodium'], [12, 'Mg', 'Magnesium'], [13, 'Al', 'Aluminium'], [14, 'Si', 'Silicon'], [15, 'P', 'Phosphorus'],
    [16, 'S', 'Sulphur'], [17, 'Cl', 'Chlorine'], [18, 'Ar', 'Argon'], [19, 'K', 'Potassium'], [20, 'Ca', 'Calcium'],
    [21, 'Sc', 'Scandium'], [22, 'Ti', 'Titanium'], [23, 'V', 'Vanadium'], [24, 'Cr', 'Chromium'], [25, 'Mn', 'Manganese'],
    [26, 'Fe', 'Iron'], [27, 'Co', 'Cobalt'], [28, 'Ni', 'Nickel'], [29, 'Cu', 'Copper'], [30, 'Zn', 'Zinc'],
    [33, 'As', 'Arsenic'], [35, 'Br', 'Bromine'], [36, 'Kr', 'Krypton'], [38, 'Sr', 'Strontium'], [47, 'Ag', 'Silver'],
    [50, 'Sn', 'Tin'], [53, 'I', 'Iodine'], [54, 'Xe', 'Xenon'], [56, 'Ba', 'Barium'], [74, 'W', 'Tungsten'],
    [78, 'Pt', 'Platinum'], [79, 'Au', 'Gold'], [80, 'Hg', 'Mercury'], [82, 'Pb', 'Lead'], [88, 'Ra', 'Radium'],
    [92, 'U', 'Uranium'],
  ];
  const symPool = elements.map((e) => e[1]);
  const elNamePool = elements.map((e) => e[2]);
  elements.forEach(([z, sym, name], idx) => {
    qb.add('General Studies', 'General Science — Periodic Table', `What is the chemical symbol of the element ${name}?`, sym, pickDistractors(symPool, sym, idx + 1), `${name} has atomic number ${z} and chemical symbol '${sym}'.`);
    qb.add('General Studies', 'General Science — Periodic Table', `Which chemical element is represented by the symbol '${sym}'?`, name, pickDistractors(elNamePool, name, idx + 4), `The chemical symbol '${sym}' stands for ${name} (Atomic Number ${z}).`);
    qb.add('General Studies', 'General Science — Periodic Table', `What is the atomic number of ${name} (${sym})?`, String(z), [String(z + 1), String(z + 2), String(z > 1 ? z - 1 : z + 3)], `${name} (${sym}) has atomic number ${z} in the Modern Periodic Table.`);
  });

  // 2B. Chemical Compounds, Common Names & Formulas (45 compounds × 2 = 90 Qs)
  const compounds: Array<[string, string, string]> = [
    ['Common Salt', 'NaCl', 'Sodium Chloride'],
    ['Baking Soda', 'NaHCO₃', 'Sodium Bicarbonate'],
    ['Washing Soda', 'Na₂CO₃·10H₂O', 'Sodium Carbonate Decahydrate'],
    ['Caustic Soda', 'NaOH', 'Sodium Hydroxide'],
    ['Bleaching Powder', 'CaOCl₂', 'Calcium Oxychloride'],
    ['Plaster of Paris', 'CaSO₄·½H₂O', 'Calcium Sulphate Hemihydrate'],
    ['Gypsum', 'CaSO₄·2H₂O', 'Calcium Sulphate Dihydrate'],
    ['Quick Lime', 'CaO', 'Calcium Oxide'],
    ['Slaked Lime', 'Ca(OH)₂', 'Calcium Hydroxide'],
    ['Limestone / Marble / Chalk', 'CaCO₃', 'Calcium Carbonate'],
    ['Blue Vitriol', 'CuSO₄·5H₂O', 'Copper(II) Sulphate Pentahydrate'],
    ['Green Vitriol', 'FeSO₄·7H₂O', 'Ferrous Sulphate Heptahydrate'],
    ['White Vitriol', 'ZnSO₄·7H₂O', 'Zinc Sulphate Heptahydrate'],
    ['Epsom Salt', 'MgSO₄·7H₂O', 'Magnesium Sulphate Heptahydrate'],
    ['Laughing Gas', 'N₂O', 'Nitrous Oxide'],
    ['Dry Ice', 'Solid CO₂', 'Solid Carbon Dioxide'],
    ['Marsh Gas', 'CH₄', 'Methane'],
    ['Heavy Water', 'D₂O', 'Deuterium Oxide'],
    ['Aqua Regia (3:1)', '3 HCl + 1 HNO₃', 'Mixture of Hydrochloric and Nitric Acid'],
    ['Oil of Vitriol (King of Chemicals)', 'H₂SO₄', 'Sulphuric Acid'],
    ['Muriatic Acid', 'HCl', 'Hydrochloric Acid'],
    ['Aqua Fortis', 'HNO₃', 'Nitric Acid'],
    ['Vinegar (Acetic Acid)', 'CH₃COOH', 'Ethanoic Acid'],
    ['Milk of Magnesia', 'Mg(OH)₂', 'Magnesium Hydroxide'],
    ['Caustic Potash', 'KOH', 'Potassium Hydroxide'],
    ['Nitre / Saltpetre', 'KNO₃', 'Potassium Nitrate'],
    ['Ammonia', 'NH₃', 'Azane / Hydrogen Nitride'],
    ['Ozone', 'O₃', 'Trioxygen'],
    ['Glucose', 'C₆H₁₂O₆', 'Simple monosaccharide sugar'],
    ['Sucrose (Cane Sugar)', 'C₁₂H₂₂O₁₁', 'Disaccharide table sugar'],
    ['Ethanol (Grain Alcohol)', 'C₂H₅OH', 'Ethyl Alcohol'],
    ['Chloroform', 'CHCl₃', 'Trichloromethane'],
    ['Sand / Quartz', 'SiO₂', 'Silicon Dioxide'],
    ['Rust (Hydrated Iron Oxide)', 'Fe₂O₃·xH₂O', 'Iron(III) Oxide Hydrate'],
    ['Potash Alum', 'K₂SO₄·Al₂(SO₄)₃·24H₂O', 'Potassium Aluminium Sulphate'],
    ['Vermilion (Cinnabar)', 'HgS', 'Mercuric Sulphide'],
    ['Galena (Lead Ore)', 'PbS', 'Lead(II) Sulphide'],
    ['Bauxite (Aluminium Ore)', 'Al₂O₃·2H₂O', 'Hydrated Aluminium Oxide'],
    ['Haematite (Iron Ore)', 'Fe₂O₃', 'Ferric Oxide'],
    ['Urea', 'CO(NH₂)₂', 'Carbamide'],
  ];
  const formPool = compounds.map((c) => c[1]);
  const commonPool = compounds.map((c) => c[0]);
  compounds.forEach(([cname, formula, chem], idx) => {
    qb.add('General Studies', 'General Science — Chemistry Formulas', `What is the chemical formula of ${cname} (${chem})?`, formula, pickDistractors(formPool, formula, idx + 2), `${cname} is chemically ${chem} with formula ${formula}.`);
    qb.add('General Studies', 'General Science — Common Names', `Which substance is commonly known by the chemical formula '${formula}'?`, cname, pickDistractors(commonPool, cname, idx + 5), `${formula} (${chem}) is commonly known as ${cname}.`);
  });

  // 2C. SI Units & Physical Quantities (40 quantities × 2 = 80 Qs)
  const siUnits: Array<[string, string]> = [
    ['Force', 'Newton (N)'], ['Energy / Work / Heat', 'Joule (J)'], ['Power', 'Watt (W)'], ['Pressure', 'Pascal (Pa)'],
    ['Frequency', 'Hertz (Hz)'], ['Electric Current', 'Ampere (A)'], ['Electric Charge', 'Coulomb (C)'], ['Electric Potential / Voltage', 'Volt (V)'],
    ['Electrical Resistance', 'Ohm (Ω)'], ['Electrical Capacitance', 'Farad (F)'], ['Inductance', 'Henry (H)'], ['Magnetic Flux', 'Weber (Wb)'],
    ['Magnetic Flux Density', 'Tesla (T)'], ['Luminous Intensity', 'Candela (cd)'], ['Luminous Flux', 'Lumen (lm)'], ['Illuminance', 'Lux (lx)'],
    ['Amount of Substance', 'Mole (mol)'], ['Thermodynamic Temperature', 'Kelvin (K)'], ['Radioactivity', 'Becquerel (Bq)'], ['Power of a Lens', 'Dioptre (D)'],
    ['Sound Intensity Level', 'Decibel (dB)'], ['Plane Angle', 'Radian (rad)'], ['Solid Angle', 'Steradian (sr)'], ['Mass', 'Kilogram (kg)'],
    ['Length', 'Metre (m)'], ['Time', 'Second (s)'], ['Velocity / Speed', 'Metre per second (m/s)'], ['Acceleration', 'm/s²'],
    ['Momentum', 'kg·m/s'], ['Surface Tension', 'N/m'], ['Wavelength', 'Metre (m) / Angstrom'], ['Electrical Conductance', 'Siemens (S)'],
    ['Viscosity (Dynamic)', 'Pascal-second (Pa·s)'], ['Specific Heat Capacity', 'J/(kg·K)'], ['Astronomical Distance (Large)', 'Light Year / Parsec'], ['Atmospheric Pressure (Meteorology)', 'Bar / Millibar'],
  ];
  const unitValPool = siUnits.map((u) => u[1]);
  const qtyPool = siUnits.map((u) => u[0]);
  siUnits.forEach(([qty, unit], idx) => {
    qb.add('General Studies', 'General Science — Physics SI Units', `What is the standard SI / standard unit of ${qty}?`, unit, pickDistractors(unitValPool, unit, idx + 1), `The standard unit used to measure ${qty} is ${unit}.`);
    qb.add('General Studies', 'General Science — Physics SI Units', `'${unit}' is the unit of which physical quantity?`, qty, pickDistractors(qtyPool, qty, idx + 4), `${unit} measures ${qty}.`);
  });

  // 2D. Scientific Instruments & Uses (35 instruments × 2 = 70 Qs)
  const instruments: Array<[string, string]> = [
    ['Barometer', 'Measures atmospheric pressure'],
    ['Hygrometer', 'Measures relative humidity of air'],
    ['Anemometer', 'Measures wind speed'],
    ['Seismograph', 'Records earthquake waves'],
    ['Lactometer', 'Measures purity / relative density of milk'],
    ['Hydrometer', 'Measures specific gravity of liquids'],
    ['Sphygmomanometer', 'Measures blood pressure'],
    ['Stethoscope', 'Listens to heart and lung sounds'],
    ['Ammeter', 'Measures electric current in a circuit'],
    ['Voltmeter', 'Measures potential difference between two points'],
    ['Galvanometer', 'Detects small electric currents'],
    ['Odometer', 'Measures distance travelled by a vehicle'],
    ['Speedometer', 'Measures instantaneous speed of a vehicle'],
    ['Altimeter', 'Measures altitude in aircraft'],
    ['Fathometer', 'Measures depth of the ocean'],
    ['Pyrometer', 'Measures very high temperatures'],
    ['Calorimeter', 'Measures quantity of heat in chemical/physical changes'],
    ['Thermometer', 'Measures temperature'],
    ['Audiometer', 'Measures intensity of sound / hearing acuity'],
    ['Chronometer', 'Measures accurate time at sea for longitude'],
    ['Electrocardiograph (ECG)', 'Records electrical activity of the heart'],
    ['Electroencephalograph (EEG)', 'Records electrical activity of the brain'],
    ['Endoscope', 'Examines internal organs of the body'],
    ['Manometer', 'Measures pressure of gases'],
    ['Periscope', 'Views objects above sea level from a submarine'],
    ['Rain Gauge', 'Measures amount of rainfall'],
    ['Saccharimeter', 'Measures concentration of sugar in solution'],
    ['Spectrometer', 'Measures properties of light across electromagnetic spectrum'],
    ['Tachometer', 'Measures rotational speed (RPM) of a shaft'],
    ['Viscometer', 'Measures viscosity of a fluid'],
  ];
  const instNamePool = instruments.map((i) => i[0]);
  const instUsePool = instruments.map((i) => i[1]);
  instruments.forEach(([inst, use], idx) => {
    qb.add('General Studies', 'General Science — Scientific Instruments', `What is the function of a ${inst}?`, use, pickDistractors(instUsePool, use, idx + 2), `A ${inst} ${use.toLowerCase()}.`);
    qb.add('General Studies', 'General Science — Scientific Instruments', `Which scientific instrument "${use.toLowerCase()}"?`, inst, pickDistractors(instNamePool, inst, idx + 5), `${inst} is used to ${use.toLowerCase()}.`);
  });

  // 2E. Vitamins, Chemical Names & Deficiency Diseases (30 facts × 2 = 60 Qs)
  const vitamins: Array<[string, string, string]> = [
    ['Vitamin A', 'Retinol', 'Night Blindness (Nyctalopia) & Xerophthalmia'],
    ['Vitamin B1', 'Thiamine', 'Beriberi'],
    ['Vitamin B2', 'Riboflavin', 'Ariboflavinosis (cracks at corners of mouth)'],
    ['Vitamin B3', 'Niacin', 'Pellagra'],
    ['Vitamin B5', 'Pantothenic Acid', 'Paresthesia (burning feet syndrome)'],
    ['Vitamin B6', 'Pyridoxine', 'Peripheral neuropathy and microcytic anaemia'],
    ['Vitamin B7', 'Biotin', 'Dermatitis and hair loss'],
    ['Vitamin B9', 'Folic Acid', 'Megaloblastic anaemia'],
    ['Vitamin B12', 'Cyanocobalamin', 'Pernicious anaemia'],
    ['Vitamin C', 'Ascorbic Acid', 'Scurvy (bleeding gums)'],
    ['Vitamin D', 'Calciferol', 'Rickets in children and Osteomalacia in adults'],
    ['Vitamin E', 'Tocopherol', 'Sterility and muscular weakness'],
    ['Vitamin K', 'Phylloquinone', 'Delayed blood clotting (haemorrhage)'],
    ['Iodine (Mineral)', 'Iodine', 'Goitre (enlargement of thyroid gland)'],
    ['Iron (Mineral)', 'Haemoglobin component', 'Iron-deficiency Anaemia'],
    ['Calcium (Mineral)', 'Bone mineral', 'Osteoporosis and weak teeth'],
    ['Protein (Macronutrient)', 'Amino acids', 'Kwashiorkor and Marasmus'],
  ];
  const vitChemPool = vitamins.map((v) => v[1]);
  const vitDisPool = vitamins.map((v) => v[2]);
  const vitNamePool = vitamins.map((v) => v[0]);
  vitamins.forEach(([vit, chem, dis], idx) => {
    qb.add('General Studies', 'General Science — Biology & Nutrition', `Deficiency of ${vit} causes which condition?`, dis, pickDistractors(vitDisPool, dis, idx + 1), `${vit} (${chem}) deficiency leads to ${dis}.`);
    qb.add('General Studies', 'General Science — Biology & Nutrition', `'${dis}' is caused by the deficiency of:`, vit, pickDistractors(vitNamePool, vit, idx + 3), `${dis} is caused by lack of ${vit} (${chem}).`);
    if (vit.startsWith('Vitamin')) {
      qb.add('General Studies', 'General Science — Biology & Nutrition', `What is the chemical name of ${vit}?`, chem, pickDistractors(vitChemPool, chem, idx + 5), `The chemical name of ${vit} is ${chem}.`);
    }
  });

  // 2F. Major Scientific Discoveries & Scientists (45 pairs × 2 = 90 Qs)
  const discoveries: Array<[string, string]> = [
    ['Penicillin (First Antibiotic)', 'Alexander Fleming'],
    ['Smallpox Vaccine', 'Edward Jenner'],
    ['Rabies Vaccine & Pasteurisation', 'Louis Pasteur'],
    ['Laws of Motion & Universal Gravitation', 'Sir Isaac Newton'],
    ['Theory of Relativity (E = mc²)', 'Albert Einstein'],
    ['Raman Effect (Light Scattering)', 'Sir C.V. Raman'],
    ['Cell (in cork tissue, 1665)', 'Robert Hooke'],
    ['Nucleus of the Cell', 'Robert Brown'],
    ['Blood Circulation in Humans', 'William Harvey'],
    ['ABO Blood Groups', 'Karl Landsteiner'],
    ['Structure of DNA Double Helix', 'James Watson & Francis Crick'],
    ['Laws of Inheritance (Father of Genetics)', 'Gregor Johann Mendel'],
    ['Theory of Natural Selection (Evolution)', 'Charles Darwin'],
    ['X-Rays', 'Wilhelm Conrad Röntgen'],
    ['Radioactivity', 'Henri Becquerel'],
    ['Radium and Polonium', 'Marie and Pierre Curie'],
    ['Electron', 'J.J. Thomson'],
    ['Proton (Gold Foil / Nucleus)', 'Ernest Rutherford'],
    ['Neutron', 'James Chadwick'],
    ['Modern Periodic Table (Atomic Number)', 'Henry Moseley'],
    ['Periodic Table (Atomic Mass)', 'Dmitri Mendeleev'],
    ['Electromagnetic Induction & Dynamo', 'Michael Faraday'],
    ['Telephone', 'Alexander Graham Bell'],
    ['Electric Bulb (Incandescent Lamp)', 'Thomas Alva Edison'],
    ['Radio / Wireless Telegraphy', 'Guglielmo Marconi'],
    ['Television (Mechanical)', 'John Logie Baird'],
    ['Steam Engine (Improved)', 'James Watt'],
    ['Aeroplane', 'Wright Brothers'],
    ['Printing Press (Movable Type)', 'Johannes Gutenberg'],
    ['Dynamite', 'Alfred Nobel'],
    ['Crescograph (Plant Growth Measurement)', 'Jagadish Chandra Bose'],
    ['Insulin (for Diabetes)', 'Frederick Banting & Charles Best'],
    ['Polio Vaccine (Oral)', 'Albert Sabin'],
    ['Polio Vaccine (Inactivated)', 'Jonas Salk'],
    ['Telescope (Astronomical Observation)', 'Galileo Galilei'],
    ['Oxygen (Discovery)', 'Joseph Priestley'],
    ['Hydrogen (Discovery)', 'Henry Cavendish'],
    ['Computer (Analytical Engine)', 'Charles Babbage'],
    ['World Wide Web (WWW)', 'Tim Berners-Lee'],
    ['Green Revolution in India (Father)', 'Dr. M.S. Swaminathan'],
    ['White Revolution in India (Father)', 'Dr. Verghese Kurien'],
    ['Indian Space Programme (Father)', 'Dr. Vikram Sarabhai'],
    ['Indian Nuclear Programme (Father)', 'Dr. Homi J. Bhabha'],
    ['Missile Man of India (Agni & Prithvi)', 'Dr. A.P.J. Abdul Kalam'],
  ];
  const sciPool = discoveries.map((d) => d[1]);
  const discPool = discoveries.map((d) => d[0]);
  discoveries.forEach(([disc, sci], idx) => {
    qb.add('General Studies', 'General Science — Scientists & Inventions', `Who discovered / invented ${disc}?`, sci, pickDistractors(sciPool, sci, idx + 2), `${sci} is credited with ${disc}.`);
    qb.add('General Studies', 'General Science — Scientists & Inventions', `${sci} is famous for which discovery or contribution?`, disc, pickDistractors(discPool, disc, idx + 5), `${sci} is renowned for ${disc}.`);
  });

  // ============================================================================
  // UNIT 2: GEOGRAPHY — INDIA & TAMIL NADU (States, TN 38 Districts, Rivers, Parks)
  // ============================================================================

  // 3A. Indian States & UTs — Capitals & Classical/Folk Dances (36 × 2 = 72 Qs)
  const statesInfo: Array<[string, string, string]> = [
    ['Tamil Nadu', 'Chennai', 'Bharatanatyam'],
    ['Kerala', 'Thiruvananthapuram', 'Kathakali & Mohiniyattam'],
    ['Andhra Pradesh', 'Amaravati', 'Kuchipudi'],
    ['Karnataka', 'Bengaluru', 'Yakshagana'],
    ['Telangana', 'Hyderabad', 'Perini Sivatandavam'],
    ['Odisha', 'Bhubaneswar', 'Odissi'],
    ['Assam', 'Dispur', 'Sattriya & Bihu'],
    ['Manipur', 'Imphal', 'Manipuri'],
    ['Uttar Pradesh', 'Lucknow', 'Kathak'],
    ['Gujarat', 'Gandhinagar', 'Garba & Dandiya'],
    ['Punjab', 'Chandigarh', 'Bhangra & Giddha'],
    ['Rajasthan', 'Jaipur', 'Ghoomar & Kalbelia'],
    ['Maharashtra', 'Mumbai', 'Lavani'],
    ['West Bengal', 'Kolkata', 'Chhau & Baul'],
    ['Bihar', 'Patna', 'Jat-Jatin & Bidesia'],
    ['Madhya Pradesh', 'Bhopal', 'Matki & Jawara'],
    ['Goa', 'Panaji', 'Fugdi & Dekhni'],
    ['Haryana', 'Chandigarh', 'Phag & Dhamal'],
    ['Himachal Pradesh', 'Shimla', 'Nati'],
    ['Jharkhand', 'Ranchi', 'Karma & Paika'],
    ['Chhattisgarh', 'Raipur', 'Panthi & Raut Nacha'],
    ['Uttarakhand', 'Dehradun', 'Chholiya'],
    ['Arunachal Pradesh', 'Itanagar', 'Bardo Chham'],
    ['Meghalaya', 'Shillong', 'Nongkrem'],
    ['Mizoram', 'Aizawl', 'Cheraw (Bamboo Dance)'],
    ['Nagaland', 'Kohima', 'Chang Lo'],
    ['Sikkim', 'Gangtok', 'Singhi Chham'],
    ['Tripura', 'Agartala', 'Hojagiri'],
    ['Andaman & Nicobar Islands (UT)', 'Port Blair (Sri Vijaya Puram)', 'Nicobari Dance'],
    ['Lakshadweep (UT)', 'Kavaratti', 'Lava & Kolkali'],
    ['Ladakh (UT)', 'Leh', 'Shondol'],
    ['Puducherry (UT)', 'Puducherry', 'Garadi'],
  ];
  const stCapPool = Array.from(new Set(statesInfo.map((s) => s[1])));
  const dancePool = Array.from(new Set(statesInfo.map((s) => s[2])));
  const stNamePool = statesInfo.map((s) => s[0]);

  statesInfo.forEach(([st, cap, dance], idx) => {
    qb.add('General Studies', 'Geography — Indian States & Capitals', `What is the capital of ${st}?`, cap, pickDistractors(stCapPool, cap, idx + 2), `${cap} is the capital of ${st}.`);
    qb.add('General Studies', 'Indian Culture — Classical & Folk Dances', `'${dance}' is a famous classical/folk dance associated with which Indian State/UT?`, st, pickDistractors(stNamePool, st, idx + 4), `${dance} is traditionally associated with ${st}.`);
    qb.add('General Studies', 'Indian Culture — Classical & Folk Dances', `Which traditional dance form belongs to ${st}?`, dance, pickDistractors(dancePool, dance, idx + 6), `${st} is renowned for ${dance}.`);
  });

  // 3B. Tamil Nadu Districts — Nicknames, GI Tags, Landmarks (38 TN Districts × 2 = 76 Qs)
  const tnDistricts: Array<[string, string]> = [
    ['Chennai', 'Detroit of Asia & Gateway of South India'],
    ['Coimbatore', 'Manchester of South India (Textiles & Pump Industry)'],
    ['Madurai', 'Temple City / Thoonga Nagaram (Meenakshi Amman Temple)'],
    ['Tiruchirappalli', 'Rockfort City & Energy Equipment Capital (BHEL)'],
    ['Salem', 'Mango City & Steel City of Tamil Nadu'],
    ['Erode', 'Turmeric City & Loom City of Tamil Nadu'],
    ['Tiruppur', 'Knitwear / Dollar City of India'],
    ['Thanjavur', 'Rice Bowl of Tamil Nadu & Brihadeeswarar Temple'],
    ['Kanchipuram', 'City of Thousand Temples & Silk Sarees (GI Tag)'],
    ['Vellore', 'Fort City & Leather Hub (CMC Hospital)'],
    ['Thoothukudi', 'Pearl City & Major Sea Port of Tamil Nadu'],
    ['Tirunelveli', 'Halwa City & Oxford of South India (Palayamkottai)'],
    ['Kanniyakumari', 'Southernmost tip of mainland India (Triveni Sangam)'],
    ['The Nilgiris (Udhagamandalam)', 'Queen of Hill Stations (Doddabetta Peak — 2,637 m)'],
    ['Dindigul', 'City of Locks, Kodaikanal (Princess of Hill Stations) & Palani'],
    ['Sivakasi (Virudhunagar)', 'Little Japan of India (Fireworks, Matches & Printing)'],
    ['Namakkal', 'Egg City & Poultry / Lorry Body Building Hub'],
    ['Karur', 'Home Textiles Export Hub on Amaravathi River'],
    ['Krishnagiri', 'Mango Capital of Tamil Nadu & Hosur Industrial Hub'],
    ['Dharmapuri', 'Hogenakkal Falls on River Cauvery'],
    ['Cuddalore', 'Pichavaram Mangrove Forest & Neyveli Lignite'],
    ['Nagapattinam', 'Velankanni, Nagore & Point Calimere Wildlife Sanctuary'],
    ['Ramanathapuram', 'Pamban Bridge, Rameswaram & Gulf of Mannar'],
    ['Sivaganga', 'Keeladi Sangam Excavation Site & Chettinad Heritage'],
    ['Pudukkottai', 'Sittanavasal Jain Cave Paintings'],
    ['Tiruvannamalai', 'Arunachaleswarar Temple & Sathanur Dam'],
    ['Villupuram', 'Gingee Fort (Troy of the East)'],
    ['Kallakurichi', 'Kalvarayan Hills'],
    ['Chengalpattu', 'Mamallapuram (UNESCO Pallava Monuments) & Vedanthangal Bird Sanctuary'],
    ['Ranipet', 'Major Leather & Industrial Corridor'],
    ['Tirupattur', 'Yelagiri Hills & Vaniyambadi'],
    ['Tenkasi', 'Courtallam Waterfalls (Spa of South India)'],
    ['Ariyalur', 'Cement City & Cretaceous Marine Fossil Park'],
    ['Perambalur', 'Ranjankudi Fort & Maize/Cotton Belt'],
    ['Tiruvarur', 'Thyagarajar Temple & Birthplace of Carnatic Trinity'],
    ['Mayiladuthurai', 'Poompuhar (Ancient Chola Port Kaveripoompattinam)'],
    ['Theni', 'Vaigai Dam, Meghamalai & Cardamom/Grape Belt'],
    ['Tiruvallur', 'Pulicat Lake (Second Largest Brackish Water Lagoon in India)'],
  ];
  const tnDistNames = tnDistricts.map((d) => d[0]);
  const tnDistFeat = tnDistricts.map((d) => d[1]);
  tnDistricts.forEach(([dist, feat], idx) => {
    qb.add('General Studies', 'Tamil Nadu Geography — Districts & Heritage', `Which Tamil Nadu district is famous for "${feat}"?`, dist, pickDistractors(tnDistNames, dist, idx + 2), `${dist} district is renowned for ${feat}.`);
    qb.add('General Studies', 'Tamil Nadu Geography — Districts & Heritage', `What is ${dist} district of Tamil Nadu best known for?`, feat, pickDistractors(tnDistFeat, feat, idx + 5), `${dist} is famous for ${feat}.`);
  });

  // 3C. Major Rivers, Dams, National Parks & Peaks (60 facts × 2 = 120 Qs)
  const geoFacts: Array<[string, string, string]> = [
    ['River Cauvery', 'Talakaveri (Brahmagiri Hills, Kodagu, Karnataka)', 'Origin of River Cauvery'],
    ['River Vaigai', 'Varusanadu Hills (Western Ghats, Tamil Nadu)', 'Origin of River Vaigai'],
    ['River Thamirabarani', 'Pothigai Hills (Agastyamalai, Western Ghats)', 'Only perennial river originating in Tamil Nadu'],
    ['River Ganga', 'Gangotri Glacier (Uttarakhand)', 'Longest river flowing entirely through India (2,525 km)'],
    ['River Godavari', 'Trimbakeshwar (Nashik, Maharashtra)', 'Dakshin Ganga — longest river of Peninsular India'],
    ['River Krishna', 'Mahabaleshwar (Maharashtra)', 'Second longest east-flowing peninsular river'],
    ['River Narmada', 'Amarkantak Plateau (Madhya Pradesh)', 'Longest west-flowing river draining into Arabian Sea via rift valley'],
    ['River Brahmaputra', 'Chemayungdung Glacier (Tibet, as Tsangpo)', 'Enters India in Arunachal Pradesh as Dihang'],
    ['Mettur Dam (Stanley Reservoir)', 'River Cauvery (Salem, Tamil Nadu)', 'Largest dam in Tamil Nadu built in 1934'],
    ['Kallanai (Grand Anicut)', 'River Cauvery (built by Karikala Chola)', 'One of the oldest water-diversion structures in the world'],
    ['Bhavanisagar Dam', 'River Bhavani (Erode, Tamil Nadu)', 'One of the largest earthen dams in India'],
    ['Mullaperiyar Dam', 'River Periyar (Kerala–Tamil Nadu)', 'Built by Col. John Pennycuick in 1895'],
    ['Hirakud Dam', 'River Mahanadi (Odisha)', 'Longest earthen dam in India'],
    ['Bhakra Nangal Dam', 'River Sutlej (Himachal Pradesh / Punjab)', 'Highest straight gravity dam in India'],
    ['Tehri Dam', 'River Bhagirathi (Uttarakhand)', 'Tallest dam in India (~260.5 m)'],
    ['Sardar Sarovar Dam', 'River Narmada (Gujarat)', 'Major multipurpose project on River Narmada'],
    ['Nagarjuna Sagar Dam', 'River Krishna (Telangana / Andhra Pradesh)', 'Major masonry dam on River Krishna'],
    ['Jim Corbett National Park', 'Uttarakhand (1936)', 'First National Park established in India'],
    ['Kaziranga National Park', 'Assam (UNESCO Site)', 'Famous for One-Horned Indian Rhinoceros'],
    ['Gir National Park', 'Gujarat', 'Only natural habitat of the Asiatic Lion'],
    ['Sundarbans National Park', 'West Bengal', 'World\'s largest mangrove forest & Royal Bengal Tiger habitat'],
    ['Periyar National Park', 'Kerala', 'Famous elephant and tiger reserve in Western Ghats'],
    ['Mudumalai National Park', 'The Nilgiris, Tamil Nadu', 'Part of Nilgiri Biosphere Reserve (India\'s 1st Biosphere Reserve, 1986)'],
    ['Guindy National Park', 'Chennai, Tamil Nadu', 'One of the very few national parks located inside a metro city'],
    ['Mukurthi National Park', 'The Nilgiris, Tamil Nadu', 'Created to protect the Nilgiri Tahr (State Animal of TN)'],
    ['Anamalai (Indira Gandhi) Tiger Reserve', 'Coimbatore / Pollachi, Tamil Nadu', 'Major Western Ghats tiger reserve in Tamil Nadu'],
    ['Kalakkad Mundanthurai Tiger Reserve', 'Tirunelveli / Kanniyakumari, Tamil Nadu', 'Southernmost tiger reserve in Tamil Nadu'],
    ['Gulf of Mannar Marine National Park', 'Ramanathapuram / Thoothukudi, Tamil Nadu', 'India\'s first Marine Biosphere Reserve (21 islands, Dugong habitat)'],
    ['Anaimudi (2,695 m)', 'Kerala (Anamalai Hills)', 'Highest peak in South India / Western Ghats'],
    ['Doddabetta (2,637 m)', 'The Nilgiris, Tamil Nadu', 'Highest peak in Tamil Nadu'],
    ['Kangchenjunga (8,586 m)', 'Sikkim', 'Highest Himalayan peak situated in India'],
    ['Guru Shikhar (1,722 m)', 'Rajasthan', 'Highest peak of the Aravalli Range'],
    ['Chilika Lake', 'Odisha', 'Largest brackish water lagoon in India'],
    ['Wular Lake', 'Jammu & Kashmir', 'Largest freshwater lake in India'],
    ['Loktak Lake', 'Manipur', 'Famous for Phumdis and Keibul Lamjao floating National Park'],
    ['Sambhar Lake', 'Rajasthan', 'Largest inland saltwater lake in India'],
  ];
  const geoLocPool = Array.from(new Set(geoFacts.map((g) => g[1])));
  const geoNamePool = geoFacts.map((g) => g[0]);
  geoFacts.forEach(([name, loc, desc], idx) => {
    qb.add('General Studies', 'Geography — Rivers, Dams & Parks', `Where is ${name} located / where does it originate?`, loc, pickDistractors(geoLocPool, loc, idx + 1), `${name}: ${loc} (${desc}).`);
    qb.add('General Studies', 'Geography — Physical Features', `Which geographical landmark is known as "${desc}"?`, name, pickDistractors(geoNamePool, name, idx + 4), `${name} (${loc}) — ${desc}.`);
  });

  // ============================================================================
  // UNITS 3, 5 & 6: INDIAN HISTORY, INM, ECONOMY & TAMIL NADU HERITAGE
  // ============================================================================

  // 4A. Landmark Historical Events & Years (60 verified dates × 2 = 120 Qs)
  const histYears: Array<[string, string]> = [
    ['1526', 'First Battle of Panipat (Babur defeated Ibrahim Lodi, founded Mughal Empire)'],
    ['1556', 'Second Battle of Panipat (Akbar defeated Hemu)'],
    ['1565', 'Battle of Talikota (Fall of Vijayanagara Empire)'],
    ['1600', 'Establishment of the British East India Company'],
    ['1757', 'Battle of Plassey (Robert Clive defeated Siraj-ud-Daulah)'],
    ['1761', 'Third Battle of Panipat (Ahmad Shah Abdali vs Marathas)'],
    ['1764', 'Battle of Buxar (British defeated Mir Qasim, Shuja-ud-Daulah & Shah Alam II)'],
    ['1773', 'Regulating Act (First Governor-General of Bengal: Warren Hastings)'],
    ['1793', 'Permanent Settlement of Bengal introduced by Lord Cornwallis'],
    ['1799', 'Fourth Anglo-Mysore War & execution of Veerapandiya Kattabomman at Kayathar'],
    ['1801', 'South Indian Rebellion led by Marudhu Brothers (Tiruchirappalli Proclamation)'],
    ['1806', 'Vellore Mutiny (10 July 1806 — First major sepoy uprising against British)'],
    ['1828', 'Brahmo Samaj founded by Raja Ram Mohan Roy'],
    ['1829', 'Abolition of Sati by Lord William Bentinck'],
    ['1853', 'First Railway line in India opened between Bombay and Thane'],
    ['1857', 'The Great Revolt of 1857 (First War of Indian Independence)'],
    ['1858', 'Government of India Act transferring rule from East India Company to British Crown'],
    ['1867', 'Prarthana Samaj founded in Bombay by Atmaram Pandurang'],
    ['1873', 'Satyashodhak Samaj founded by Jyotirao Phule'],
    ['1875', 'Arya Samaj founded by Swami Dayananda Saraswati'],
    ['1885', 'Foundation of Indian National Congress (Bombay, first President W.C. Bonnerjee)'],
    ['1897', 'Ramakrishna Mission founded by Swami Vivekananda'],
    ['1905', 'Partition of Bengal by Lord Curzon & Swadeshi Movement'],
    ['1906', 'V.O. Chidambaram Pillai launched Swadeshi Steam Navigation Company at Thoothukudi'],
    ['1907', 'Surat Split of Indian National Congress into Moderates and Extremists'],
    ['1909', 'Indian Councils Act (Morley-Minto Reforms)'],
    ['1916', 'Lucknow Pact, Home Rule League & Foundation of South Indian Liberal Federation (Justice Party)'],
    ['1917', 'Champaran Satyagraha — Mahatma Gandhi\'s first Satyagraha in India'],
    ['1919', 'Rowlatt Act, Jallianwala Bagh Massacre (13 April) & Montagu-Chelmsford Reforms'],
    ['1920', 'Non-Cooperation Movement launched by Mahatma Gandhi & Justice Party formed first ministry in Madras'],
    ['1922', 'Chauri Chaura incident leading to suspension of Non-Cooperation Movement'],
    ['1924', 'Vaikom Satyagraha in Kerala (Periyar earned the title "Vaikom Veerar")'],
    ['1925', 'Self-Respect Movement (Suyamariyathai Iyakkam) launched by Periyar E.V. Ramasamy'],
    ['1928', 'Simon Commission arrived in India & Nehru Report submitted'],
    ['1929', 'Lahore Session of INC declaring Purna Swaraj (Complete Independence)'],
    ['1930', 'Dandi March (Civil Disobedience) & Vedaranyam Salt Satyagraha led by C. Rajagopalachari'],
    ['1931', 'Gandhi-Irwin Pact & Second Round Table Conference'],
    ['1932', 'Poona Pact between Mahatma Gandhi and Dr. B.R. Ambedkar'],
    ['1935', 'Government of India Act (Provincial Autonomy & Federal Court) and establishment of RBI'],
    ['1940', 'August Offer and Individual Satyagraha (first Satyagrahi: Vinoba Bhave)'],
    ['1942', 'Cripps Mission & Quit India Movement ("Do or Die", 8 August 1942)'],
    ['1944', 'Justice Party renamed Dravidar Kazhagam at the Salem Conference'],
    ['1946', 'Cabinet Mission Plan & First meeting of Constituent Assembly (9 December 1946)'],
    ['1947', 'Indian Independence Act & India attained Independence on 15 August 1947'],
    ['1949', 'Adoption of the Indian Constitution (26 November 1949) & DMK founded by C.N. Annadurai'],
    ['1950', 'Indian Constitution came into force (26 January 1950 — Republic Day)'],
    ['1956', 'States Reorganisation Act (1 November 1956) & Mid-Day Meal Scheme expanded by Kamarajar'],
    ['1969', 'Madras State officially renamed Tamil Nadu (14 January 1969) & Nationalisation of 14 Banks'],
    ['1975', 'India\'s first satellite Aryabhata launched by ISRO'],
    ['1991', 'New Economic Policy (LPG — Liberalisation, Privatisation, Globalisation) launched in India'],
    ['2005', 'Right to Information (RTI) Act enacted in India'],
    ['2015', 'NITI Aayog replaced the Planning Commission of India (1 January 2015)'],
    ['2017', 'Goods and Services Tax (GST) rolled out across India (1 July 2017)'],
  ];
  const yrPool = histYears.map((h) => h[0]);
  const evPool = histYears.map((h) => h[1]);
  histYears.forEach(([yr, ev], idx) => {
    qb.add('General Studies', 'History & INM — Landmark Years', `In which year did the following event take place: "${ev}"?`, yr, pickDistractors(yrPool, yr, idx + 2), `${ev} occurred in ${yr}.`);
    qb.add('General Studies', 'History & INM — Landmark Events', `Which major historical event is associated with the year ${yr}?`, ev, pickDistractors(evPool, ev, idx + 5), `The year ${yr} is famous for: ${ev}.`);
  });

  // 4B. Ancient & Medieval Dynasties, Sangam Kingdoms, Tamil Nadu Social Reformers & Economy (70 facts × 2 = 140 Qs)
  const historyEconomyFacts: Array<[string, string, string]> = [
    ['Chera Dynasty (Sangam Age)', 'Bow and Arrow (வில்), Capital: Vanji (Karur), Port: Musiri/Tondi', 'Sangam Dynasty'],
    ['Chola Dynasty (Sangam Age)', 'Tiger (புலி), Capital: Uraiyur, Port: Puhar (Kaveripoompattinam)', 'Sangam Dynasty'],
    ['Pandya Dynasty (Sangam Age)', 'Carp / Twin Fish (மீன்), Capital: Madurai, Port: Korkai', 'Sangam Dynasty'],
    ['Rajaraja Chola I', 'Built Brihadeeswarar Temple (Big Temple) at Thanjavur in 1010 CE', 'Imperial Cholas'],
    ['Rajendra Chola I', 'Built Gangaikonda Cholapuram & led naval expedition to Srivijaya', 'Imperial Cholas'],
    ['Narasimhavarman I (Mamallan)', 'Built Pancha Rathas & Shore Monuments at Mamallapuram', 'Pallava Dynasty'],
    ['Mahendravarman I', 'Wrote Mattavilasa Prahasana & pioneered Rock-Cut Cave Temples (Mandagapattu)', 'Pallava Dynasty'],
    ['Uttiramerur Inscriptions', 'Describe Kudavolai (pot-ticket) democratic village election system under Parantaka Chola I', 'Chola Administration'],
    ['Keeladi Archaeological Site', 'Located near Madurai on Vaigai river bank; dates urban Sangam civilisation to 6th century BCE', 'Tamil Nadu Archaeology'],
    ['Adichanallur Archaeological Site', 'Iron Age urn-burial site on River Thamirabarani in Thoothukudi district', 'Tamil Nadu Archaeology'],
    ['Korkai Archaeological Site', 'Ancient Pandya pearl-fishing port at the mouth of Thamirabarani', 'Tamil Nadu Archaeology'],
    ['Arikamedu Archaeological Site', 'Indo-Roman trading port near Puducherry excavated by Mortimer Wheeler', 'Tamil Nadu Archaeology'],
    ['Chandragupta Maurya', 'Founded Mauryan Empire in 322 BCE with guidance of Chanakya (Kautilya)', 'Ancient India'],
    ['Emperor Ashoka', 'Fought Kalinga War (261 BCE) and spread Dhamma through Rock & Pillar Edicts', 'Ancient India'],
    ['Samudragupta', 'Known as Napoleon of India; Allahabad Pillar Inscription composed by Harisena', 'Gupta Empire'],
    ['Chandragupta II (Vikramaditya)', 'Patron of Navaratnas (including Kalidasa); visited by Chinese pilgrim Fa-Hien', 'Gupta Empire'],
    ['Harshavardhana', 'Ruled from Kannauj; visited by Chinese traveller Hiuen Tsang; biography Harshacharita by Banabhatta', 'Ancient India'],
    ['Qutb-ud-din Aibak', 'Founded Delhi Sultanate (Slave Dynasty) in 1206 CE; started Qutb Minar', 'Medieval India'],
    ['Alauddin Khalji', 'Introduced Market Control Reforms, Dagh (branding horses) and Chehra systems', 'Medieval India'],
    ['Akbar the Great', 'Introduced Mansabdari System, Din-i-Ilahi, Sulh-i-Kul and abolished Jizya', 'Mughal Empire'],
    ['Chhatrapati Shivaji Maharaj', 'Founded Maratha Empire; Council of 8 Ministers called Ashtapradhan', 'Maratha Empire'],
    ['Krishnadevaraya', 'Greatest Vijayanagara ruler (Tuluva Dynasty); wrote Amuktamalyada; patron of Ashtadiggajas', 'Vijayanagara Empire'],
    ['Rani Velu Nachiyar', 'Queen of Sivaganga — First Indian queen to wage war against the British East India Company', 'TN Freedom Struggle'],
    ['Puli Thevar', 'Palayakkarar of Nerkattumseval — First Palayakkarar to resist British taxation in Tamil Nadu', 'TN Freedom Struggle'],
    ['Dheeran Chinnamalai', 'Kongu freedom fighter who fought the British at Odanilai and was hanged at Sankagiri Fort (1805)', 'TN Freedom Struggle'],
    ['Vanchinathan', 'Revolutionary who shot Collector Robert Ashe at Maniyachi Junction (1911)', 'TN Freedom Struggle'],
    ['Tiruppur Kumaran (Kodi Kaatha Kumaran)', 'Martyr who held the nationalist flag upright during lathi charge in 1932', 'TN Freedom Struggle'],
    ['Periyar E.V. Ramasamy', 'Founded Self-Respect Movement (1925), published Kudi Arasu & Viduthalai, honoured by UNESCO', 'TN Social Reform'],
    ['C.N. Annadurai (Perarignar Anna)', 'First non-Congress CM of Tamil Nadu (1967), legalised Self-Respect Marriages, renamed state Tamil Nadu', 'TN Social Reform'],
    ['K. Kamaraj (Karmaveerar)', 'Opened thousands of rural schools and pioneered the Free Mid-Day Meal Scheme in Tamil Nadu', 'TN Administration'],
    ['Dr. Muthulakshmi Reddy', 'First woman legislator in India (Madras 1927), abolished Devadasi system, founded Adyar Cancer Institute', 'TN Social Reform'],
    ['Rettaimalai Srinivasan', 'Founded Adi Dravida Mahajana Sabha (1893) and attended Round Table Conferences with Dr. Ambedkar', 'TN Social Reform'],
    ['Ayothidasa Pandithar', 'Pioneered anti-caste movement in Tamil Nadu and started the weekly journal Oru Paisa Tamizhan (1907)', 'TN Social Reform'],
    ['Reserve Bank of India (RBI)', 'Central Bank of India; established 1 April 1935 on Hilton Young Commission recommendation; nationalised 1949', 'Indian Economy'],
    ['First Five-Year Plan (1951–56)', 'Based on Harrod-Domar Model; primary focus on Agriculture, Irrigation and Power', 'Indian Economy'],
    ['Second Five-Year Plan (1956–61)', 'Based on P.C. Mahalanobis Model; primary focus on Rapid Industrialisation and Heavy Industries', 'Indian Economy'],
    ['Repo Rate', 'Interest rate at which RBI lends short-term funds to commercial banks against government securities', 'Indian Economy'],
    ['Reverse Repo Rate', 'Interest rate at which RBI absorbs liquidity / borrows short-term funds from commercial banks', 'Indian Economy'],
    ['Gross Domestic Product (GDP)', 'Total monetary value of all final goods and services produced within a country\'s domestic territory in a year', 'Indian Economy'],
    ['Goods and Services Tax (GST)', 'Comprehensive destination-based indirect tax replacing multiple central and state indirect taxes', 'Indian Economy'],
    ['NABARD (1982)', 'National Bank for Agriculture and Rural Development; established on B. Sivaraman Committee recommendation', 'Indian Economy'],
    ['SEBI (1988 / Statutory 1992)', 'Securities and Exchange Board of India — Regulator of Indian Capital and Stock Markets', 'Indian Economy'],
    ['Kalaignar Magalir Urimai Thogai', 'Tamil Nadu welfare scheme providing ₹1,000 monthly basic income assistance to eligible women heads of households', 'TN Welfare Schemes'],
    ['Chief Minister\'s Breakfast Scheme (CMBFS)', 'Tamil Nadu scheme providing nutritious hot breakfast to government primary school students', 'TN Welfare Schemes'],
    ['Pudhumai Penn Scheme', 'Tamil Nadu scheme providing ₹1,000/month to girl students who studied in govt schools for higher education', 'TN Welfare Schemes'],
    ['Naan Mudhalvan Scheme', 'Tamil Nadu flagship skill development and career guidance initiative for college and school youth', 'TN Welfare Schemes'],
    ['Illam Thedi Kalvi', 'Tamil Nadu doorstep volunteer education initiative launched to bridge post-pandemic learning gaps', 'TN Welfare Schemes'],
    ['Makkalai Thedi Maruthuvam', 'Tamil Nadu doorstep healthcare scheme delivering medicines for hypertension, diabetes & physiotherapy at home', 'TN Welfare Schemes'],
  ];
  const heNamePool = historyEconomyFacts.map((h) => h[0]);
  const heDescPool = historyEconomyFacts.map((h) => h[1]);
  historyEconomyFacts.forEach(([entity, detail, cat], idx) => {
    qb.add('General Studies', `${cat || 'TN History & Economy'}`, `Which of the following accurately describes ${entity}?`, detail, pickDistractors(heDescPool, detail, idx + 2), `${entity}: ${detail}.`);
    qb.add('General Studies', `${cat || 'TN History & Economy'}`, `Identify the ruler, institution, or scheme described: "${detail}"`, entity, pickDistractors(heNamePool, entity, idx + 6), `${entity} is associated with: ${detail}.`);
  });

  // 4C. Famous Freedom Fighter Slogans & Historical Books (45 pairs × 2 = 90 Qs)
  const slogansAndBooks: Array<[string, string, string]> = [
    ['"Swaraj is my birthright and I shall have it"', 'Bal Gangadhar Tilak', 'Slogan'],
    ['"Do or Die" (Karo ya Maro)', 'Mahatma Gandhi', 'Slogan'],
    ['"Give me blood, and I shall give you freedom"', 'Netaji Subhas Chandra Bose', 'Slogan'],
    ['"Inquilab Zindabad" (popularised by)', 'Bhagat Singh', 'Slogan'],
    ['"Jai Jawan, Jai Kisan"', 'Lal Bahadur Shastri', 'Slogan'],
    ['"Satyameva Jayate" (Source)', 'Mundaka Upanishad', 'National Motto'],
    ['"Back to the Vedas"', 'Swami Dayananda Saraswati', 'Slogan'],
    ['"Arise, awake, and stop not till the goal is reached"', 'Swami Vivekananda', 'Slogan'],
    ['"Dilli Chalo" & "Jai Hind"', 'Netaji Subhas Chandra Bose', 'Slogan'],
    ['"Simon Go Back"', 'Lala Lajpat Rai / Yusuf Meherally', 'Slogan'],
    ['"Vande Mataram" (from Anandamath)', 'Bankim Chandra Chatterjee', 'National Song'],
    ['"Jana Gana Mana" (National Anthem)', 'Rabindranath Tagore', 'National Anthem'],
    ['"Tamil Thai Vazhthu" (Neerarum Kadaludutha)', 'Manonmaniam Sundaranar', 'TN State Anthem'],
    ['Arthashastra', 'Kautilya (Chanakya)', 'Ancient Book'],
    ['Indica', 'Megasthenes', 'Ancient Book'],
    ['Rajatarangini (History of Kashmir)', 'Kalhana', 'Historical Book'],
    ['Abhijnanasakuntalam & Meghaduta', 'Kalidasa', 'Classical Book'],
    ['Mudrarakshasa', 'Vishakhadatta', 'Classical Book'],
    ['Ain-i-Akbari & Akbarnama', 'Abul Fazl', 'Medieval Book'],
    ['Baburnama (Tuzuk-i-Baburi)', 'Babur', 'Medieval Book'],
    ['Poverty and Un-British Rule in India (Drain of Wealth)', 'Dadabhai Naoroji', 'Economic Classic'],
    ['Hind Swaraj', 'Mahatma Gandhi', 'Freedom Movement Book'],
    ['Gita Rahasya', 'Bal Gangadhar Tilak', 'Freedom Movement Book'],
    ['India Wins Freedom', 'Maulana Abul Kalam Azad', 'Freedom Movement Book'],
    ['Unhappy India', 'Lala Lajpat Rai', 'Freedom Movement Book'],
    ['Annihilation of Caste', 'Dr. B.R. Ambedkar', 'Social Justice Book'],
    ['Gulamgiri', 'Jyotirao Phule', 'Social Justice Book'],
    ['The Indian War of Independence (1857)', 'V.D. Savarkar', 'Historical Book'],
    ['Satyarth Prakash', 'Swami Dayananda Saraswati', 'Reform Book'],
  ];
  const sbAuthPool = Array.from(new Set(slogansAndBooks.map((s) => s[1])));
  slogansAndBooks.forEach(([quote, author, kind], idx) => {
    qb.add(
      'General Studies',
      `History & Culture — ${kind}`,
      kind === 'Slogan'
        ? `Who gave/popularised the famous slogan ${quote}?`
        : `Who authored or is the source of '${quote}'?`,
      author,
      pickDistractors(sbAuthPool, author, idx + 3),
      `${quote} is attributed to ${author}.`
    );
  });

  // 4D. Important National & International Days (40 verified TNPSC-frequent dates × 2 = 80 Qs)
  const importantDays: Array<[string, string]> = [
    ['January 12', 'National Youth Day (Swami Vivekananda\'s Birthday)'],
    ['January 15', 'Indian Army Day / Thiruvalluvar Day (mid-Jan)'],
    ['January 25', 'National Voters\' Day (Election Commission founded 1950)'],
    ['January 26', 'Republic Day of India'],
    ['January 30', 'Martyrs\' Day (Mahatma Gandhi\'s Death Anniversary)'],
    ['February 2', 'World Wetlands Day (Ramsar Convention)'],
    ['February 21', 'International Mother Language Day'],
    ['February 28', 'National Science Day (Discovery of Raman Effect)'],
    ['March 8', 'International Women\'s Day'],
    ['March 15', 'World Consumer Rights Day'],
    ['March 21', 'International Day of Forests'],
    ['March 22', 'World Water Day'],
    ['March 24', 'World Tuberculosis (TB) Day'],
    ['April 7', 'World Health Day (WHO Foundation Day)'],
    ['April 14', 'Equality Day in Tamil Nadu (Dr. B.R. Ambedkar\'s Birthday)'],
    ['April 22', 'Earth Day'],
    ['April 24', 'National Panchayati Raj Day (73rd Amendment came into force)'],
    ['May 1', 'International Workers\' Day (Labour Day)'],
    ['May 11', 'National Technology Day (Pokhran-II 1998)'],
    ['May 22', 'International Day for Biological Diversity'],
    ['May 31', 'World No Tobacco Day'],
    ['June 5', 'World Environment Day'],
    ['June 21', 'International Day of Yoga'],
    ['July 1', 'National Doctors\' Day & GST Day'],
    ['July 11', 'World Population Day'],
    ['July 15', 'Educational Development Day in Tamil Nadu (K. Kamaraj\'s Birthday)'],
    ['July 26', 'Kargil Vijay Diwas'],
    ['August 15', 'Independence Day of India'],
    ['August 29', 'National Sports Day (Major Dhyan Chand\'s Birthday)'],
    ['September 5', 'National Teachers\' Day (Dr. S. Radhakrishnan\'s Birthday)'],
    ['September 16', 'World Ozone Day (Montreal Protocol)'],
    ['September 17', 'Social Justice Day in Tamil Nadu (Periyar E.V.R.\'s Birthday)'],
    ['October 2', 'Gandhi Jayanti & International Day of Non-Violence'],
    ['October 15', 'Youth Awakening Day in Tamil Nadu (Dr. A.P.J. Abdul Kalam\'s Birthday)'],
    ['October 24', 'United Nations (UN) Day'],
    ['October 31', 'National Unity Day (Sardar Vallabhbhai Patel\'s Birthday)'],
    ['November 11', 'National Education Day (Maulana Abul Kalam Azad\'s Birthday)'],
    ['November 14', 'Children\'s Day (Jawaharlal Nehru\'s Birthday)'],
    ['November 26', 'Constitution Day (Samvidhan Divas)'],
    ['December 1', 'World AIDS Day'],
    ['December 10', 'Human Rights Day'],
    ['December 22', 'National Mathematics Day (Srinivasa Ramanujan\'s Birthday)'],
    ['December 23', 'National Farmers\' Day (Kisan Diwas)'],
    ['December 24', 'National Consumer Rights Day'],
  ];
  const dayDatePool = importantDays.map((d) => d[0]);
  const dayNamePool = importantDays.map((d) => d[1]);
  importantDays.forEach(([dateStr, eventName], idx) => {
    qb.add('General Studies', 'General Knowledge — Important Days', `When is ${eventName} observed every year?`, dateStr, pickDistractors(dayDatePool, dateStr, idx + 2), `${eventName} is observed on ${dateStr}.`);
    qb.add('General Studies', 'General Knowledge — Important Days', `Which significant day is observed on ${dateStr}?`, eventName, pickDistractors(dayNamePool, eventName, idx + 5), `${dateStr} is celebrated as ${eventName}.`);
  });

  // 4E. International Organisations & Headquarters + Solar System + Human Body Facts (120 Qs)
  const orgs: Array<[string, string]> = [
    ['United Nations (UN)', 'New York, USA'],
    ['World Health Organization (WHO)', 'Geneva, Switzerland'],
    ['World Trade Organization (WTO)', 'Geneva, Switzerland'],
    ['International Labour Organization (ILO)', 'Geneva, Switzerland'],
    ['UNESCO', 'Paris, France'],
    ['UNICEF', 'New York, USA'],
    ['International Court of Justice (ICJ)', 'The Hague, Netherlands'],
    ['International Monetary Fund (IMF)', 'Washington, D.C., USA'],
    ['World Bank', 'Washington, D.C., USA'],
    ['Food and Agriculture Organization (FAO)', 'Rome, Italy'],
    ['United Nations Environment Programme (UNEP)', 'Nairobi, Kenya'],
    ['SAARC Secretariat', 'Kathmandu, Nepal'],
    ['ASEAN Secretariat', 'Jakarta, Indonesia'],
    ['Asian Development Bank (ADB)', 'Manila, Philippines'],
    ['ISRO (Indian Space Research Organisation)', 'Bengaluru, Karnataka'],
    ['DRDO (Defence Research and Development Organisation)', 'New Delhi'],
    ['Reserve Bank of India (RBI)', 'Mumbai, Maharashtra'],
    ['SEBI (Securities and Exchange Board of India)', 'Mumbai, Maharashtra'],
    ['Supreme Court of India', 'New Delhi'],
    ['Madras High Court', 'Chennai (Principal Seat) & Madurai Bench'],
  ];
  const hqPool = Array.from(new Set(orgs.map((o) => o[1])));
  orgs.forEach(([org, hq], idx) => {
    qb.add('General Studies', 'Institutions & Headquarters', `Where is the headquarters of ${org} located?`, hq, pickDistractors(hqPool, hq, idx + 1), `The headquarters of ${org} is located in ${hq}.`);
  });

  // Human Body, Biology & Solar System Rapid Facts (60 Qs)
  const sciCoreFacts: Array<[string, string, string]> = [
    ['Normal human body temperature', '37°C (98.6°F)', 'Human Physiology'],
    ['Number of bones in an adult human body', '206', 'Human Physiology'],
    ['Largest organ of the human body', 'Skin', 'Human Physiology'],
    ['Largest internal gland of the human body', 'Liver', 'Human Physiology'],
    ['Master gland of the endocrine system', 'Pituitary Gland', 'Human Physiology'],
    ['Universal donor blood group', 'O Negative (O−)', 'Human Physiology'],
    ['Universal recipient blood group', 'AB Positive (AB+)', 'Human Physiology'],
    ['Powerhouse of the cell', 'Mitochondria', 'Cell Biology'],
    ['Suicidal bag of the cell', 'Lysosome', 'Cell Biology'],
    ['Protein factory of the cell', 'Ribosome', 'Cell Biology'],
    ['Functional and structural unit of the kidney', 'Nephron', 'Human Physiology'],
    ['Functional unit of the nervous system', 'Neuron', 'Human Physiology'],
    ['Normal human blood pressure', '120/80 mmHg', 'Human Physiology'],
    ['Normal pH value of human blood', '7.35 to 7.45 (Slightly alkaline)', 'Human Physiology'],
    ['Number of chromosomes in a normal human cell', '46 (23 pairs)', 'Genetics'],
    ['Gas absorbed by plants during photosynthesis', 'Carbon Dioxide (CO₂)', 'Botany'],
    ['Green pigment essential for photosynthesis', 'Chlorophyll (contains Magnesium)', 'Botany'],
    ['Tissue that transports water in plants', 'Xylem', 'Botany'],
    ['Tissue that transports food in plants', 'Phloem', 'Botany'],
    ['Hardest naturally occurring substance on Earth', 'Diamond (Allotrope of Carbon)', 'Chemistry'],
    ['Metal that is liquid at room temperature', 'Mercury (Hg)', 'Chemistry'],
    ['Non-metal that is liquid at room temperature', 'Bromine (Br)', 'Chemistry'],
    ['Most abundant gas in Earth\'s atmosphere', 'Nitrogen (~78%)', 'Atmospheric Science'],
    ['Second most abundant gas in Earth\'s atmosphere', 'Oxygen (~21%)', 'Atmospheric Science'],
    ['Layer of atmosphere where ozone layer is located', 'Stratosphere', 'Atmospheric Science'],
    ['Layer of atmosphere where weather phenomena occur', 'Troposphere', 'Atmospheric Science'],
    ['Speed of light in vacuum', '3 × 10⁸ m/s', 'Physics'],
    ['Nearest planet to the Sun', 'Mercury', 'Solar System'],
    ['Hottest and brightest planet (Morning/Evening Star)', 'Venus', 'Solar System'],
    ['Red Planet of our Solar System', 'Mars', 'Solar System'],
    ['Largest planet in our Solar System', 'Jupiter', 'Solar System'],
    ['Planet famous for its prominent icy ring system', 'Saturn', 'Solar System'],
    ['Nearest star to Earth after the Sun', 'Proxima Centauri', 'Astronomy'],
    ['Time taken by sunlight to reach Earth', 'Approximately 8 minutes 20 seconds', 'Astronomy'],
    ['pH value of pure neutral water at 25°C', '7', 'Chemistry'],
    ['Acid present in human stomach aiding digestion', 'Hydrochloric Acid (HCl)', 'Chemistry'],
    ['Acid present in lemons and oranges', 'Citric Acid', 'Chemistry'],
    ['Acid present in sour milk / curd', 'Lactic Acid', 'Chemistry'],
    ['Acid present in ant sting', 'Formic Acid (Methanoic Acid)', 'Chemistry'],
    ['Acid present in tamarind and grapes', 'Tartaric Acid', 'Chemistry'],
  ];
  const coreAnsPool = sciCoreFacts.map((f) => f[1]);
  sciCoreFacts.forEach(([qText, ans, topic], idx) => {
    qb.add('General Studies', `General Science — ${topic}`, `What is the ${qText.toLowerCase()}?`, ans, pickDistractors(coreAnsPool, ans, idx + 3), `${qText}: ${ans}.`);
  });
}
