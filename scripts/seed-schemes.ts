// =====================================================
// Seed Script — 30 Real Indian Government Schemes
// Run: npx tsx scripts/seed-schemes.ts
// =====================================================
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const schemes = [
  // ==================== AGRICULTURE ====================
  {
    name: "PM Kisan Samman Nidhi",
    name_hindi: "प्रधानमंत्री किसान सम्मान निधि",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    category: "agriculture",
    description: "Direct income support of Rs 6,000 per year to small and marginal farmer families across India in three equal installments of Rs 2,000 each.",
    benefits: ["Rs 6,000/year direct bank transfer", "Three installments of Rs 2,000 each", "No middlemen — direct DBT"],
    eligibility_criteria: {
      occupation: ["farmer"],
      land_holding: 2,
      custom_rules: [
        "Must own cultivable land",
        "Land should be in farmer's name",
        "Family income > Rs 10 lakh/year ineligible",
        "Government employees ineligible",
        "Income tax payers ineligible"
      ]
    },
    documents_required: ["Aadhaar Card", "Land Records (Khasra-Khatauni)", "Bank Account Details", "Mobile Number"],
    application_link:"https://pmkisan.gov.in/RegistrationForm.aspx",
    helpline: "155261 / 1800-115-526",
    is_active: true,
    tags: ["farmer", "kisan", "agriculture", "income", "direct benefit transfer"],
    funding_amount: "Rs 6,000/year",
    source_url: "https://pmkisan.gov.in"
  },
  {
    name: "Pradhan Mantri Fasal Bima Yojana",
    name_hindi: "प्रधानमंत्री फसल बीमा योजना",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    category: "agriculture",
    description: "Crop insurance scheme providing financial support to farmers in case of crop failure due to natural calamities, pests, or diseases.",
    benefits: ["Crop loss compensation", "2% premium for Kharif crops", "1.5% premium for Rabi crops", "Full actuarial premium for horticulture"],
    eligibility_criteria: {
      occupation: ["farmer"],
      custom_rules: ["All farmers including sharecroppers and tenant farmers eligible", "Must have insurable interest in crop"]
    },
    documents_required: ["Land Records", "Aadhaar Card", "Bank Account", "Sowing Certificate"],
    application_link: "https://pmfby.gov.in/farmerRegistrationForm",
    helpline: "1800-200-7710",
    is_active: true,
    tags: ["farmer", "insurance", "crop", "kharif", "rabi", "natural disaster"],
    source_url: "https://pmfby.gov.in"
  },
  {
    name: "Kisan Credit Card",
    name_hindi: "किसान क्रेडिट कार्ड",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    category: "agriculture",
    description: "Provides farmers with affordable credit for agricultural needs including crop cultivation, maintenance, and allied activities through a revolving credit system.",
    benefits: ["Credit up to Rs 3 lakh at 4% interest", "Interest subvention of 3%", "No collateral up to Rs 1.6 lakh", "Flexible repayment"],
    eligibility_criteria: {
      occupation: ["farmer"],
      custom_rules: ["Owner cultivators, tenant farmers, sharecroppers eligible", "Self Help Groups eligible", "Joint Liability Groups eligible"]
    },
    documents_required: ["Land Records", "Aadhaar Card", "Passport Photo", "Bank Account"],
    application_link: "https://www.nabard.org/kcc",
    helpline: "1800-200-7710",
    is_active: true,
    tags: ["farmer", "credit", "loan", "bank", "agriculture"],
    funding_amount: "Up to Rs 3 lakh"
  },

  // ==================== HEALTH ====================
  {
    name: "Ayushman Bharat PM-JAY",
    name_hindi: "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना",
    ministry: "Ministry of Health and Family Welfare",
    category: "health",
    description: "World's largest health insurance scheme providing coverage of Rs 5 lakh per family per year for secondary and tertiary hospitalization to poor and vulnerable families.",
    benefits: ["Rs 5 lakh health coverage per family/year", "Cashless treatment at empanelled hospitals", "Pre-existing diseases covered", "No premium payment for beneficiaries"],
    eligibility_criteria: {
      custom_rules: [
        "Based on SECC 2011 database",
        "Deprivation criteria for rural families",
        "Occupational criteria for urban families",
        "D1-D7 deprivation categories",
        "Families with no adult member aged 16-59 eligible",
        "Manual scavenger families eligible"
      ],
      income_limit: 300000
    },
    documents_required: ["Aadhaar Card", "Ration Card", "SECC Data Verification"],
    application_link: "https://pmjay.gov.in",
    helpline: "14555 / 1800-111-565",
    is_active: true,
    tags: ["health", "insurance", "hospital", "treatment", "BPL", "poor"],
    funding_amount: "Rs 5 lakh/year coverage"
  },
  {
    name: "Pradhan Mantri Suraksha Bima Yojana",
    name_hindi: "प्रधानमंत्री सुरक्षा बीमा योजना",
    ministry: "Ministry of Finance",
    category: "health",
    description: "Accident insurance scheme offering Rs 2 lakh coverage for accidental death or permanent total disability at just Rs 12/year premium.",
    benefits: ["Rs 2 lakh accidental death coverage", "Rs 1 lakh for partial disability", "Only Rs 20/year premium", "Simple enrollment via bank"],
    eligibility_criteria: {
      min_age: 18,
      max_age: 70,
      custom_rules: ["Must have a bank account with Aadhaar linked", "Auto-debit of premium from account"]
    },
    documents_required: ["Aadhaar Card", "Bank Account"],
    application_link: "https://www.jansuraksha.gov.in",
    is_active: true,
    tags: ["insurance", "accident", "death", "disability", "cheap premium"],
    funding_amount: "Rs 2 lakh coverage at Rs 20/year"
  },

  // ==================== EDUCATION ====================
  {
    name: "National Scholarship Portal - Post Matric",
    name_hindi: "राष्ट्रीय छात्रवृत्ति पोर्टल - पोस्ट मैट्रिक",
    ministry: "Ministry of Education",
    category: "scholarship",
    description: "Scholarship for SC/ST/OBC/Minority students for studies post-class 10 including intermediate, graduation, post-graduation, and professional courses.",
    benefits: ["Maintenance allowance", "Course fees reimbursement", "Book allowance", "Study tour charges"],
    eligibility_criteria: {
      min_age: 14,
      max_age: 35,
      caste: ["SC", "ST", "OBC"],
      income_limit: 250000,
      education: "Post-Matric (Class 11 onwards)",
      custom_rules: ["Minimum 50% marks in previous exam", "Not receiving any other scholarship"]
    },
    documents_required: ["Aadhaar Card", "Caste Certificate", "Income Certificate", "Mark Sheets", "Bank Account", "Admission Proof"],
    application_link: "https://scholarships.gov.in",
    helpline: "0120-6619540",
    is_active: true,
    tags: ["scholarship", "education", "SC", "ST", "OBC", "student", "college"],
    funding_amount: "Up to Rs 3,000/month maintenance"
  },
  {
    name: "Pradhan Mantri Vidya Lakshmi Yojana",
    name_hindi: "प्रधानमंत्री विद्या लक्ष्मी योजना",
    ministry: "Ministry of Education",
    category: "education",
    description: "Education loan scheme providing easy access to education loans for higher studies through a single-window portal for multiple banks.",
    benefits: ["Loans up to Rs 6.5 lakh without collateral", "Interest subsidy for economically weaker sections", "Single portal for multiple bank applications", "Moratorium during study period"],
    eligibility_criteria: {
      min_age: 18,
      education: "Minimum Class 12 pass",
      income_limit: 450000,
      custom_rules: ["Must have secured admission in recognized institution", "Indian national", "Full-time courses eligible"]
    },
    documents_required: ["Aadhaar Card", "Admission Letter", "Course Fee Structure", "Income Certificate", "Academic Records"],
    application_link: "https://www.vidyalakshmi.co.in",
    is_active: true,
    tags: ["education loan", "higher education", "college", "student loan"],
    funding_amount: "Up to Rs 6.5 lakh without collateral"
  },

  // ==================== WOMEN WELFARE ====================
  {
    name: "Pradhan Mantri Matru Vandana Yojana",
    name_hindi: "प्रधानमंत्री मातृ वंदना योजना",
    ministry: "Ministry of Women and Child Development",
    category: "women_welfare",
    description: "Maternity benefit scheme providing Rs 5,000 in three installments to pregnant women and lactating mothers for their first living child.",
    benefits: ["Rs 5,000 cash benefit in 3 installments", "Compensation for wage loss", "Improved nutrition and health", "Direct bank transfer"],
    eligibility_criteria: {
      gender: "female",
      custom_rules: [
        "For first living child only",
        "Pregnant and lactating women 19 years and above",
        "Not applicable to government employed women",
        "Must be registered at anganwadi/health centre"
      ]
    },
    documents_required: ["Aadhaar Card", "MCP Card", "Bank Account", "Marriage Certificate"],
    application_link: "https://pmmvy.nic.in",
    helpline: "7998799804",
    is_active: true,
    tags: ["maternity", "pregnancy", "women", "mother", "child", "nutrition"],
    funding_amount: "Rs 5,000 total"
  },
  {
    name: "Beti Bachao Beti Padhao",
    name_hindi: "बेटी बचाओ बेटी पढ़ाओ",
    ministry: "Ministry of Women and Child Development",
    category: "women_welfare",
    description: "Campaign and scheme to address declining child sex ratio and promote welfare, education, and empowerment of the girl child.",
    benefits: ["Sukanya Samridhi Account with high interest", "Rs 1.5 lakh tax deduction", "Education fund for girl child", "Free education for girls"],
    eligibility_criteria: {
      gender: "female",
      max_age: 10,
      custom_rules: ["Sukanya Samridhi Account can be opened for girls below 10 years", "Account matures at 21 years"]
    },
    documents_required: ["Birth Certificate of Girl Child", "Aadhaar Card of Parents", "Address Proof"],
    application_link: "https://wcd.nic.in/bbbp-schemes",
    is_active: true,
    tags: ["girl child", "education", "savings", "women", "beti"],
    funding_amount: "7.6% interest on Sukanya Samridhi Account"
  },

  // ==================== HOUSING ====================
  {
    name: "Pradhan Mantri Awas Yojana - Urban",
    name_hindi: "प्रधानमंत्री आवास योजना - शहरी",
    ministry: "Ministry of Housing and Urban Affairs",
    category: "housing",
    description: "Housing for All by 2022 — provides financial assistance and interest subsidy for purchase/construction of homes for EWS, LIG, and MIG categories.",
    benefits: ["Interest subsidy of 3-6.5% on home loans", "Rs 2.67 lakh average subsidy", "Rs 1.5 lakh central grant for EWS", "In-situ slum rehabilitation"],
    eligibility_criteria: {
      income_limit: 1800000,
      custom_rules: [
        "Beneficiary family should not own a pucca house",
        "EWS: Income up to Rs 3 lakh/year",
        "LIG: Income Rs 3-6 lakh/year",
        "MIG-I: Income Rs 6-12 lakh/year",
        "MIG-II: Income Rs 12-18 lakh/year"
      ]
    },
    documents_required: ["Aadhaar Card", "Income Certificate", "Property Documents", "Bank Account", "Caste Certificate if applicable"],
    application_link: "https://pmaymis.gov.in",
    helpline: "1800-11-6163",
    is_active: true,
    tags: ["housing", "home", "loan", "subsidy", "urban", "EWS", "LIG"],
    funding_amount: "Interest subsidy up to Rs 2.67 lakh"
  },
  {
    name: "Pradhan Mantri Awas Yojana - Gramin",
    name_hindi: "प्रधानमंत्री आवास योजना - ग्रामीण",
    ministry: "Ministry of Rural Development",
    category: "housing",
    description: "Rural housing scheme providing financial assistance to construct pucca (permanent) houses with basic amenities to homeless and kutcha/dilapidated house owners in rural India.",
    benefits: ["Rs 1.2 lakh in plains (Rs 1.3 lakh in hills/NE/IAP)", "90 days MGNREGS wage for construction", "Toilet under SBM-G", "LPG connection under PMUY"],
    eligibility_criteria: {
      custom_rules: [
        "Based on SECC 2011 data",
        "Houseless families prioritized",
        "Kutcha/dilapidated house owners",
        "SC/ST priority",
        "Widows/ex-servicemen priority"
      ]
    },
    documents_required: ["Aadhaar Card", "Bank Account", "SECC Data Verification", "Land Documents"],
    application_link: "https://pmayg.nic.in",
    helpline: "1800-11-6446",
    is_active: true,
    tags: ["housing", "rural", "gramin", "pucca house", "BPL", "construction"],
    funding_amount: "Rs 1.2-1.3 lakh"
  },

  // ==================== EMPLOYMENT ====================
  {
    name: "MGNREGA - Mahatma Gandhi National Rural Employment Guarantee",
    name_hindi: "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी",
    ministry: "Ministry of Rural Development",
    category: "employment",
    description: "Legal guarantee of 100 days of wage employment per year to every rural household whose adult members volunteer to do unskilled manual work.",
    benefits: ["100 days guaranteed employment per year", "Rs 220-350/day wages (state-specific)", "Work within 5km of residence", "Unemployment allowance if work not provided"],
    eligibility_criteria: {
      custom_rules: [
        "Adult members of rural households",
        "Willing to do unskilled manual work",
        "Must apply at local Gram Panchayat",
        "Job Card mandatory"
      ]
    },
    documents_required: ["Aadhaar Card", "Job Card (obtained from Gram Panchayat)", "Bank Account"],
    application_link: "https://nrega.nic.in",
    helpline: "1800-111-555",
    is_active: true,
    tags: ["employment", "rural", "NREGA", "labor", "work", "daily wage"],
    funding_amount: "100 days employment/year"
  },
  {
    name: "Pradhan Mantri Mudra Yojana",
    name_hindi: "प्रधानमंत्री मुद्रा योजना",
    ministry: "Ministry of Finance",
    category: "employment",
    description: "Provides micro-finance loans to small and micro enterprises for income-generating activities. Three categories: Shishu, Kishor, and Tarun.",
    benefits: ["Shishu: Loans up to Rs 50,000", "Kishor: Rs 50,000 to Rs 5 lakh", "Tarun: Rs 5 lakh to Rs 10 lakh", "No collateral required", "Low interest rates"],
    eligibility_criteria: {
      custom_rules: [
        "Non-corporate, non-farm small/micro enterprises",
        "Manufacturing, trading, service sector",
        "No income criteria",
        "New or existing businesses eligible"
      ]
    },
    documents_required: ["Aadhaar Card", "PAN Card", "Business Plan", "Bank Statements", "Address Proof"],
    application_link: "https://mudra.org.in",
    helpline: "1800-180-1111",
    is_active: true,
    tags: ["loan", "business", "entrepreneur", "small business", "micro enterprise", "self employment"],
    funding_amount: "Up to Rs 10 lakh"
  },

  // ==================== SKILL DEVELOPMENT ====================
  {
    name: "Pradhan Mantri Kaushal Vikas Yojana",
    name_hindi: "प्रधानमंत्री कौशल विकास योजना",
    ministry: "Ministry of Skill Development and Entrepreneurship",
    category: "skill_development",
    description: "Free skill training and certification to improve employability of Indian youth with monetary reward on successful completion and placement assistance.",
    benefits: ["Free skill training (200+ courses)", "Rs 8,000 average reward on completion", "Government-recognized certification", "Placement assistance", "Accident insurance during training"],
    eligibility_criteria: {
      min_age: 15,
      max_age: 45,
      custom_rules: ["Indian national", "Must be school/college dropout or unemployed youth", "No minimum education required for most courses"]
    },
    documents_required: ["Aadhaar Card", "Bank Account", "Educational Certificates if any"],
    application_link: "https://www.pmkvyofficial.org",
    helpline: "1800-123-9626",
    is_active: true,
    tags: ["skill", "training", "youth", "employment", "certificate", "NSDC"],
    funding_amount: "Free training + Rs 8,000 reward"
  },

  // ==================== FINANCIAL INCLUSION ====================
  {
    name: "Pradhan Mantri Jan Dhan Yojana",
    name_hindi: "प्रधानमंत्री जन धन योजना",
    ministry: "Ministry of Finance",
    category: "financial_inclusion",
    description: "Financial inclusion program ensuring access to banking, insurance, pension, and credit for unbanked population with zero balance account.",
    benefits: ["Zero balance bank account", "Rs 10,000 overdraft facility", "RuPay debit card", "Rs 2 lakh accidental insurance", "Rs 30,000 life insurance", "Access to pension schemes"],
    eligibility_criteria: {
      min_age: 10,
      custom_rules: ["No documents required for small accounts", "Aadhaar-based KYC", "One account per person"]
    },
    documents_required: ["Aadhaar Card (preferred)", "Or any officially valid document for KYC"],
    application_link: "https://pmjdy.gov.in",
    is_active: true,
    tags: ["bank account", "zero balance", "financial inclusion", "debit card", "insurance"],
    funding_amount: "Rs 10,000 overdraft + insurance"
  },
  {
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana",
    name_hindi: "प्रधानमंत्री जीवन ज्योति बीमा योजना",
    ministry: "Ministry of Finance",
    category: "financial_inclusion",
    description: "Life insurance scheme offering Rs 2 lakh coverage for death at just Rs 330/year premium renewable annually.",
    benefits: ["Rs 2 lakh life insurance coverage", "Only Rs 436/year premium", "Simple enrollment through bank", "Any cause of death covered"],
    eligibility_criteria: {
      min_age: 18,
      max_age: 50,
      custom_rules: ["Must have a savings bank account", "Aadhaar linked to bank account preferred", "Auto-debit on May 31st each year"]
    },
    documents_required: ["Bank Account", "Aadhaar Card"],
    application_link: "https://www.jansuraksha.gov.in",
    is_active: true,
    tags: ["life insurance", "death benefit", "cheap insurance", "Jan Dhan"],
    funding_amount: "Rs 2 lakh at Rs 436/year"
  },
  {
    name: "Atal Pension Yojana",
    name_hindi: "अटल पेंशन योजना",
    ministry: "Ministry of Finance",
    category: "financial_inclusion",
    description: "Pension scheme for workers in unorganized sector guaranteeing minimum monthly pension of Rs 1,000-5,000 after age 60 based on contributions.",
    benefits: ["Guaranteed pension Rs 1,000 to Rs 5,000/month after 60", "Government co-contribution of 50% (up to Rs 1,000/year)", "Spouse gets same pension on subscriber's death", "Nominee gets corpus amount"],
    eligibility_criteria: {
      min_age: 18,
      max_age: 40,
      custom_rules: ["Must have a savings bank account", "Must not be covered under any statutory social security scheme", "Income tax payers not eligible for government co-contribution"]
    },
    documents_required: ["Bank Account", "Aadhaar Card", "Mobile Number"],
    application_link: "https://www.npscra.nsdl.co.in/scheme-details.php",
    is_active: true,
    tags: ["pension", "retirement", "unorganized sector", "old age"],
    funding_amount: "Rs 1,000-5,000/month pension"
  },

  // ==================== STARTUP ====================
  {
    name: "Startup India Initiative",
    name_hindi: "स्टार्टअप इंडिया",
    ministry: "Ministry of Commerce and Industry",
    category: "startup",
    description: "Flagship initiative to build a strong startup ecosystem and transform India into a country of job creators. Provides tax benefits, fast-track registration, and funding.",
    benefits: ["3-year income tax exemption", "Tax exemption on investments", "Fast-track patent examination", "Self-certification compliance", "Rs 10,000 crore Fund of Funds", "Startup India Hub access"],
    eligibility_criteria: {
      custom_rules: [
        "Entity should be less than 10 years old",
        "Annual turnover not exceeding Rs 100 crore",
        "Should be working towards innovation/scalable model",
        "Must be incorporated as Pvt Ltd, LLP, or Partnership"
      ]
    },
    documents_required: ["Certificate of Incorporation", "PAN Card", "Startup India Registration"],
    application_link: "https://www.startupindia.gov.in",
    is_active: true,
    tags: ["startup", "entrepreneur", "tax benefit", "funding", "innovation", "business"],
    source_url: "https://www.startupindia.gov.in"
  },

  // ==================== SENIOR CITIZEN ====================
  {
    name: "Pradhan Mantri Vaya Vandana Yojana",
    name_hindi: "प्रधानमंत्री वय वंदना योजना",
    ministry: "Ministry of Finance",
    category: "senior_citizen",
    description: "Pension scheme exclusively for senior citizens aged 60 years and above guaranteeing 7.4% return with monthly/quarterly/half-yearly/annual pension options.",
    benefits: ["Assured return of 7.4% per annum", "Pension for 10 years", "Loan facility up to 75% after 3 years", "Death benefit — full purchase price returned"],
    eligibility_criteria: {
      min_age: 60,
      custom_rules: ["Purchase price maximum Rs 15 lakh", "Managed by LIC of India"]
    },
    documents_required: ["Aadhaar Card", "Age Proof", "Bank Account", "Cancelled Cheque"],
    application_link: "https://licindia.in/Products/Pension-Plans/Pradhan-Mantri-Vaya-Vandana-Yojana",
    is_active: true,
    tags: ["senior citizen", "pension", "old age", "retirement", "LIC"],
    funding_amount: "7.4% assured return on max Rs 15 lakh"
  },
  {
    name: "Indira Gandhi National Old Age Pension Scheme",
    name_hindi: "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना",
    ministry: "Ministry of Rural Development",
    category: "senior_citizen",
    description: "Monthly pension for destitute elderly people aged 60+ from BPL households under National Social Assistance Programme.",
    benefits: ["Rs 200/month for age 60-79", "Rs 500/month for age 80+", "Direct bank transfer", "Doorstep delivery if no bank"],
    eligibility_criteria: {
      min_age: 60,
      income_limit: 0,
      custom_rules: ["Must be in BPL category", "Should be destitute with no regular means of subsistence", "Listed in SECC database preferred"]
    },
    documents_required: ["Aadhaar Card", "Age Proof", "BPL Ration Card", "Bank Account"],
    helpline: "1800-111-555",
    is_active: true,
    tags: ["old age pension", "BPL", "senior citizen", "NSAP", "social security"],
    funding_amount: "Rs 200-500/month"
  },

  // ==================== DISABILITY ====================
  {
    name: "Divyangjan Scholarship Scheme",
    name_hindi: "दिव्यांगजन छात्रवृत्ति योजना",
    ministry: "Ministry of Social Justice and Empowerment",
    category: "disability",
    description: "Scholarship for students with disabilities for pursuing technical and professional courses at graduate and postgraduate level.",
    benefits: ["Rs 20,000/year for degree courses", "Rs 25,000/year for PG courses", "Maintenance allowance", "Book allowance", "Transport allowance"],
    eligibility_criteria: {
      has_disability: true,
      min_age: 18,
      income_limit: 250000,
      custom_rules: ["Minimum 40% disability", "Disability Certificate mandatory", "Enrolled in recognized institution", "Not receiving other government scholarship"]
    },
    documents_required: ["Disability Certificate", "Aadhaar Card", "Income Certificate", "Admission Letter", "Mark Sheets", "Bank Account"],
    application_link: "https://scholarships.gov.in",
    is_active: true,
    tags: ["disability", "scholarship", "divyang", "education", "specially abled"],
    funding_amount: "Rs 20,000-25,000/year"
  },

  // ==================== RURAL DEVELOPMENT ====================
  {
    name: "Pradhan Mantri Gram Sadak Yojana",
    name_hindi: "प्रधानमंत्री ग्राम सड़क योजना",
    ministry: "Ministry of Rural Development",
    category: "rural_development",
    description: "Provides all-weather road connectivity to unconnected habitations with population of 500+ in plains and 250+ in hilly/tribal areas.",
    benefits: ["All-weather road connectivity", "Boost to agricultural marketing", "Access to health and education services", "Economic development of rural areas"],
    eligibility_criteria: {
      custom_rules: [
        "Applicable to unconnected rural habitations",
        "Plains: habitations with 500+ population",
        "Hills/tribal/NE: habitations with 250+ population",
        "Applied through Gram Panchayat"
      ]
    },
    documents_required: ["Community application through Gram Panchayat"],
    application_link: "https://pmgsy.nic.in",
    is_active: true,
    tags: ["road", "rural", "connectivity", "infrastructure", "village"]
  },
  {
    name: "Deen Dayal Antyodaya Yojana - National Rural Livelihoods Mission",
    name_hindi: "दीन दयाल अंत्योदय योजना - राष्ट्रीय ग्रामीण आजीविका मिशन",
    ministry: "Ministry of Rural Development",
    category: "rural_development",
    description: "Organizes rural poor women into Self Help Groups (SHGs), links them to banks, and supports livelihood diversification through skill training and enterprise support.",
    benefits: ["Free SHG formation support", "Revolving fund Rs 10,000-15,000 per SHG", "Bank linkage Rs 1-5 lakh", "Skill training and placement", "Community Investment Fund"],
    eligibility_criteria: {
      gender: "female",
      custom_rules: [
        "Rural women from BPL/SECC households",
        "Group of 10-15 women form SHG",
        "No existing SHG membership required initially"
      ]
    },
    documents_required: ["Aadhaar Card", "BPL Certificate", "Group Formation Documents"],
    application_link: "https://aajeevika.gov.in",
    helpline: "1800-180-5999",
    is_active: true,
    tags: ["women", "SHG", "rural", "livelihood", "self help group", "loan"],
    funding_amount: "Rs 10,000-15,000 revolving fund + bank linkage"
  },

  // ==================== SANITATION / ENVIRONMENT ====================
  {
    name: "Pradhan Mantri Ujjwala Yojana",
    name_hindi: "प्रधानमंत्री उज्ज्वला योजना",
    ministry: "Ministry of Petroleum and Natural Gas",
    category: "other",
    description: "Provides free LPG connections to women from BPL households to protect their health from indoor air pollution caused by traditional cooking fuels.",
    benefits: ["Free LPG connection worth Rs 1,600", "Deposit-free cylinder", "First refill free", "EMI option for stove and refill"],
    eligibility_criteria: {
      gender: "female",
      income_limit: 200000,
      custom_rules: [
        "Adult woman from BPL household",
        "SECC-2011 listed or PM Jan Dhan Account holder",
        "No existing LPG connection in household",
        "Aadhaar and bank account mandatory"
      ]
    },
    documents_required: ["Aadhaar Card", "BPL Ration Card", "Bank Account", "Address Proof"],
    application_link: "https://www.pmuy.gov.in",
    helpline: "1906",
    is_active: true,
    tags: ["LPG", "gas", "cooking", "women", "BPL", "fuel", "ujjwala"],
    funding_amount: "Free LPG connection worth Rs 1,600"
  },

  // ==================== TRIBAL WELFARE ====================
  {
    name: "Eklavya Model Residential Schools",
    name_hindi: "एकलव्य मॉडल आवासीय विद्यालय",
    ministry: "Ministry of Tribal Affairs",
    category: "tribal_welfare",
    description: "Provides quality middle and high school education to Scheduled Tribe children in remote tribal areas with residential facilities on par with Navodaya Vidyalayas.",
    benefits: ["Free residential education Class 6-12", "Free books, uniform, boarding", "Sports and cultural facilities", "Coaching for competitive exams", "Computer education"],
    eligibility_criteria: {
      caste: ["ST"],
      min_age: 10,
      max_age: 14,
      custom_rules: ["For admission to Class 6 only", "Must be ST student from local tribal area", "Selection through entrance test"]
    },
    documents_required: ["ST Certificate", "Birth Certificate", "Aadhaar Card", "Proof of Residence"],
    application_link: "https://tribal.nic.in/emrs.aspx",
    is_active: true,
    tags: ["tribal", "ST", "education", "residential school", "class 6", "free"],
    funding_amount: "Free residential education"
  },
  {
    name: "PM Van Dhan Vikas Kendras",
    name_hindi: "पीएम वन धन विकास केंद्र",
    ministry: "Ministry of Tribal Affairs",
    category: "tribal_welfare",
    description: "Creates tribal enterprise clusters for collection, value addition, and marketing of Minor Forest Produce (MFP) to improve tribal livelihoods.",
    benefits: ["Working capital Rs 15 lakh per VDVK", "Skill training and capacity building", "Market linkage for forest produce", "Better prices for tribal produce", "Enterprise development support"],
    eligibility_criteria: {
      caste: ["ST"],
      custom_rules: [
        "Tribal communities dependent on forest for livelihood",
        "Groups of 300 tribal members form one VDVK",
        "Located in forest areas"
      ]
    },
    documents_required: ["ST Certificate", "Aadhaar Card", "Group Formation Documents"],
    application_link: "https://trifed.tribal.gov.in",
    is_active: true,
    tags: ["tribal", "forest", "livelihood", "minor forest produce", "enterprise"],
    funding_amount: "Rs 15 lakh per cluster"
  },

  // ==================== MINORITY WELFARE ====================
  {
    name: "Pradhan Mantri Jan Vikas Karyakram",
    name_hindi: "प्रधानमंत्री जन विकास कार्यक्रम",
    ministry: "Ministry of Minority Affairs",
    category: "minority_welfare",
    description: "Infrastructure development program for minority-concentrated areas covering education, health, skill development, and basic amenities.",
    benefits: ["School buildings and hostels", "ITI/Polytechnic skill centers", "Health facilities", "Drinking water supply", "Sanitation infrastructure"],
    eligibility_criteria: {
      custom_rules: [
        "For residents of minority-concentrated areas",
        "Muslim, Christian, Sikh, Buddhist, Zoroastrian, Jain communities",
        "District/block/village with 25%+ minority population"
      ]
    },
    documents_required: ["Community application through local body"],
    application_link: "https://minorityaffairs.gov.in",
    is_active: true,
    tags: ["minority", "Muslim", "Christian", "Sikh", "infrastructure", "education"]
  },

  // ==================== ENERGY ====================
  {
    name: "PM Surya Ghar Muft Bijli Yojana",
    name_hindi: "पीएम सूर्य घर मुफ्त बिजली योजना",
    ministry: "Ministry of New and Renewable Energy",
    category: "other",
    description: "Provides subsidy for rooftop solar panels to generate 300 units free electricity per month and earn income by selling surplus power back to grid.",
    benefits: ["Up to 300 units free electricity/month", "Central subsidy Rs 30,000-78,000", "Earn from surplus power sold to grid", "Loan at concessional rates", "Reduced electricity bills"],
    eligibility_criteria: {
      custom_rules: [
        "Must own residential property",
        "Property must have electricity connection",
        "Must have suitable rooftop area",
        "Income limit for higher subsidy (EWS/LIG)"
      ]
    },
    documents_required: ["Aadhaar Card", "Electricity Bill", "Property Documents", "Bank Account"],
    application_link: "https://pmsuryghar.gov.in",
    is_active: true,
    tags: ["solar", "electricity", "energy", "rooftop", "subsidy", "green energy"],
    funding_amount: "Rs 30,000-78,000 subsidy"
  },
];

async function seedSchemes() {
  console.log("🌱 Seeding BharatSeva AI database with government schemes...\n");

  // Clear existing schemes (optional — comment out to append)
  // const { error: deleteError } = await supabase.from("schemes").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  // if (deleteError) console.error("Delete error:", deleteError);

  let successCount = 0;
  let errorCount = 0;

  for (const scheme of schemes) {
    const { error } = await supabase.from("schemes").upsert({
      ...scheme,
      updated_at: new Date().toISOString(),
    }, { onConflict: "name" });

    if (error) {
      console.error(`❌ Failed: ${scheme.name}`, error.message);
      errorCount++;
    } else {
      console.log(`✅ Seeded: ${scheme.name}`);
      successCount++;
    }
  }

  console.log(`\n📊 Results: ${successCount} succeeded, ${errorCount} failed`);
  console.log("🎉 Seeding complete! Now run: npm run embed");
}

seedSchemes().catch(console.error);
