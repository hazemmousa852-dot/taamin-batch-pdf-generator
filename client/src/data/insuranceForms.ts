export type InsuranceForm = {
  id: string;
  name: string;
  fileName: string;
  size: number;
};

export type InsuranceFormCategory = {
  id: string;
  order: number;
  folderId: string;
  title: string;
  description: string;
  forms: InsuranceForm[];
};

// Public Google Drive catalog. PDF bytes are requested only after the user chooses preview or download.
export const insuranceFormCategories: InsuranceFormCategory[] = [
  {
    order: 1,
    id: "insurance-number",
    folderId: "10tXTDxf1IiiHZd9iWLzHBo21p7HBFnOX",
    title: "الرقم التأميني",
    description: "طلبات تسجيل الرقم التأميني أو تعديله للمصريين والأجانب.",
    forms: [
      {
        id: "1KJlu8ygZGNgvQUA_AaqALw0yt8bphRUZ",
        fileName:
          "01_نموذج رقم 47 مكرر - طلب تسجيل أو تعديل رقم تأميني للأجنبي.pdf",
        name: "نموذج رقم 47 مكرر - طلب تسجيل أو تعديل رقم تأميني للأجنبي",
        size: 333604,
      },
      {
        id: "1aCzxaW32D-WHY_ZKkGQKpwvhocKz-Liu",
        fileName: "02_نموذج رقم 47 - طلب تسجيل أو تعديل رقم تأميني.pdf",
        name: "نموذج رقم 47 - طلب تسجيل أو تعديل رقم تأميني",
        size: 291806,
      },
    ],
  },
  {
    order: 2,
    id: "standard-establishments",
    folderId: "1t1zAQVUpDBpezT7gAXZMJv0tJc1NeOvI",
    title: "المنشآت النمطية",
    description:
      "نماذج اشتراك المنشأة والعاملين، تحديث البيانات، التفويض، كشوف الحساب والاعتراضات.",
    forms: [
      {
        id: "15uNRhMjjtTwQAz6CM5MovDGVAGUCRrKe",
        fileName: "03_نموذج رقم 1 - طلب اشتراك مؤمن عليه (نمطي).pdf",
        name: "نموذج رقم 1 - طلب اشتراك مؤمن عليه (نمطي)",
        size: 151829,
      },
      {
        id: "1P9oLfldh7A_Qf3zSXK1dYYqXSV6syAbm",
        fileName: "04_نموذج رقم 2 مكرر - طلب الاشتراك عن منشأة.pdf",
        name: "نموذج رقم 2 مكرر - طلب الاشتراك عن منشأة",
        size: 124358,
      },
      {
        id: "1s7b-Je5vFliI2VDHSuVYYWDu7aK_Ce8f",
        fileName:
          "05_نموذج رقم 11 - نموذج توقيع صاحب العمل أو المدير المسئول.pdf",
        name: "نموذج رقم 11 - نموذج توقيع صاحب العمل أو المدير المسئول",
        size: 115114,
      },
      {
        id: "18KCLf89CPwNEm8BHuqzTYe1g93tCRCf6",
        fileName:
          "06_نموذج رقم 12 - إخطار تغيير أو تحديث في بيانات المنشأة.pdf",
        name: "نموذج رقم 12 - إخطار تغيير أو تحديث في بيانات المنشأة",
        size: 120332,
      },
      {
        id: "1Y01Mpf_1eh05dl0CZGVpgxIYOHeogh-U",
        fileName: "07_نموذج رقم 76 - طلب إنهاء اشتراك منشأة.pdf",
        name: "نموذج رقم 76 - طلب إنهاء اشتراك منشأة",
        size: 314776,
      },
      {
        id: "180scxmQnKwKKZItTa5SA0S31mPtDX6Us",
        fileName:
          "08_نموذج رقم 77 - طلب العرض على لجنة بحث اعتراضات أصحاب الأعمال.pdf",
        name: "نموذج رقم 77 - طلب العرض على لجنة بحث اعتراضات أصحاب الأعمال",
        size: 107489,
      },
      {
        id: "18I7Z5LG8iu8ehy7Mfk0pQuuM5IEk2_k0",
        fileName:
          "09_نموذج رقم 61 - طلب تخفيض اشتراكات التأمين الاجتماعي مقابل الحقوق المالية.pdf",
        name: "نموذج رقم 61 - طلب تخفيض اشتراكات التأمين الاجتماعي مقابل الحقوق المالية",
        size: 109944,
      },
      {
        id: "1dBA1KSXQY1rBKGuZvqDUw0NLYjIZxsZM",
        fileName: "10_طلب إضافة مفوض إلكتروني.pdf",
        name: "طلب إضافة مفوض إلكتروني",
        size: 306158,
      },
      {
        id: "19X97DqZVlWr9qyngx0X8wTybkFzzlFTI",
        fileName:
          "11_نموذج رقم 61 مكرر - طلب تخفيض اشتراكات التأمين الاجتماعي حالة العلاج والرعاية الطبية.pdf",
        name: "نموذج رقم 61 مكرر - طلب تخفيض اشتراكات التأمين الاجتماعي حالة العلاج والرعاية الطبية",
        size: 125002,
      },
      {
        id: "1ZP_uDhMbIZNkSau5E1yZVBThj7BpC9yR",
        fileName: "12_طلب استخراج كشف حساب منشأة.pdf",
        name: "طلب استخراج كشف حساب منشأة",
        size: 105298,
      },
    ],
  },
  {
    order: 3,
    id: "special-establishments",
    folderId: "1eqjTCMPF-xTibqciM9UZ5fYesP96gn0s",
    title: "المنشآت النوعية",
    description:
      "نماذج الفئات والمنشآت النوعية والسيارات ومراكب الصيد وتعديل بياناتها وإنهاء اشتراكها.",
    forms: [
      {
        id: "1hNxilyWfiy0PykrvOVB0p239fY08y-tD",
        fileName: "13_نموذج رقم 1 - طلب اشتراك مؤمن عليه (منشآت نوعية).pdf",
        name: "نموذج رقم 1 - طلب اشتراك مؤمن عليه (منشآت نوعية)",
        size: 151830,
      },
      {
        id: "1mFFx3rY5djV6R3j8CDcxP-Imjhflhgud",
        fileName:
          "14_نموذج رقم 6 - إخطار بانتهاء اشتراك مؤمن عليه (منشآت نوعية).pdf",
        name: "نموذج رقم 6 - إخطار بانتهاء اشتراك مؤمن عليه (منشآت نوعية)",
        size: 129085,
      },
      {
        id: "17LzAyCRLp02Yu5h3B9Lzczz2pXAbcnOT",
        fileName: "15_طلب اشتراك مركب صيد.pdf",
        name: "طلب اشتراك مركب صيد",
        size: 311761,
      },
      {
        id: "1zzmWbg_Fz3-mCpmCIrhelMA8nJINfdtD",
        fileName: "16_نموذج رقم 44 - طلب إنهاء اشتراك سيارة أو مركب صيد.pdf",
        name: "نموذج رقم 44 - طلب إنهاء اشتراك سيارة أو مركب صيد",
        size: 306268,
      },
      {
        id: "1nBmTNyYEGgK9uZRciSkZbPLk3aXxghHm",
        fileName: "17_طلب تعديل بيانات الأساسية لمركب صيد.pdf",
        name: "طلب تعديل بيانات الأساسية لمركب صيد",
        size: 112510,
      },
      {
        id: "1KtAndpB3P2nBNxPLGnMdL6KfsPYwkufp",
        fileName: "18_طلب تعديل بيانات السيارة.pdf",
        name: "طلب تعديل بيانات السيارة",
        size: 284255,
      },
      {
        id: "1vlJJljZhyLjGtAKYiD2V4MsXsYJKVrjd",
        fileName: "19_طلب إضافة مدة غير مسجلة (سيارات).pdf",
        name: "طلب إضافة مدة غير مسجلة (سيارات)",
        size: 279916,
      },
      {
        id: "1MgCvnmmjoHnwbX45SZ4cr9eHfRAPNCO5",
        fileName: "20_طلب تجديد رخصة سيارة أو تجديد مركب صيد.pdf",
        name: "طلب تجديد رخصة سيارة أو تجديد مركب صيد",
        size: 302458,
      },
      {
        id: "1JATmOB34WLnRyT6hsl8JSTfWkmoyF6Nb",
        fileName:
          "21_طلب تجديد رخصة قيادة سيارة أو بطاقة مقاولات أو بطاقة صيد.pdf",
        name: "طلب تجديد رخصة قيادة سيارة أو بطاقة مقاولات أو بطاقة صيد",
        size: 287660,
      },
      {
        id: "1cV8biDg83bLvp96kaR_Xbd5YgDsgvATD",
        fileName: "22_طلب تسجيل بيانات أو نقل ملكية سيارة.pdf",
        name: "طلب تسجيل بيانات أو نقل ملكية سيارة",
        size: 302169,
      },
    ],
  },
  {
    order: 4,
    id: "insurance-coverage",
    folderId: "1CkYfxFhwa7P2pHRKGY5T7IIzz-AVR1g_",
    title: "التغطية التأمينية",
    description:
      "بدء أو إنهاء التغطية، تعديل الأجور والبيانات، ضم المدد والمعاش الإضافي.",
    forms: [
      {
        id: "1mMMJZELbzB10pZ0P0kuJ_v8bBLAotXuw",
        fileName: "23_نموذج رقم 1 - طلب اشتراك مؤمن عليه (تغطية تأمينية).pdf",
        name: "نموذج رقم 1 - طلب اشتراك مؤمن عليه (تغطية تأمينية)",
        size: 152267,
      },
      {
        id: "1pE_qEBbDZhHa8PmRwd6b3v1fpnWg7-jU",
        fileName:
          "24_نموذج رقم 1 مكرر - طلب اشتراك مؤمن عليه (عاملين بالخارج - أصحاب أعمال - عمالة غير منتظمة).pdf",
        name: "نموذج رقم 1 مكرر - طلب اشتراك مؤمن عليه (عاملين بالخارج - أصحاب أعمال - عمالة غير منتظمة)",
        size: 168506,
      },
      {
        id: "1A1WVzYo_Mi8BVoiBvYV3APygJoagFpLW",
        fileName:
          "25_نموذج رقم 2 - إخطار بتعديل أو تحديث بيانات أجور المؤمن عليهم.pdf",
        name: "نموذج رقم 2 - إخطار بتعديل أو تحديث بيانات أجور المؤمن عليهم",
        size: 136505,
      },
      {
        id: "1zhF3fzgWV2UItqmPAHzHuSvUcJd0pEJf",
        fileName: "26_نموذج رقم 4 - طلب إضافة مدد سابقة.pdf",
        name: "نموذج رقم 4 - طلب إضافة مدد سابقة",
        size: 290140,
      },
      {
        id: "1QK9sX1XTnKc6ioeBUsNdebeUMX2FQFwX",
        fileName: "27_نموذج رقم 5 - نموذج بيانات التغطية التأمينية.pdf",
        name: "نموذج رقم 5 - نموذج بيانات التغطية التأمينية",
        size: 169378,
      },
      {
        id: "1oPt8xwBQT2vEjGPtN2yHUB-5k6HvAy35",
        fileName:
          "28_نموذج رقم 6 - إخطار بانتهاء اشتراك مؤمن عليه (تغطية تأمينية).pdf",
        name: "نموذج رقم 6 - إخطار بانتهاء اشتراك مؤمن عليه (تغطية تأمينية)",
        size: 129193,
      },
      {
        id: "1vlYB-0LqcgdOBIk8AXxA3tZ-yw_ER3Rr",
        fileName: "29_نموذج رقم 8 - طلب حساب مدة ضمن مدة الاشتراك.pdf",
        name: "نموذج رقم 8 - طلب حساب مدة ضمن مدة الاشتراك",
        size: 141812,
      },
      {
        id: "1FwYqX4xmI6morjP1EnxCn-DengtKhfGh",
        fileName: "30_نموذج رقم 21 - طلب الاشتراك في نظام المعاش الإضافي.pdf",
        name: "نموذج رقم 21 - طلب الاشتراك في نظام المعاش الإضافي",
        size: 128774,
      },
      {
        id: "1TeOt7FBPBtALdKTbX03G_1cQufVANr1G",
        fileName:
          "31_نموذج رقم 40 - طلب اشتراك مؤمن عليه من أصحاب الأجور الحكمية.pdf",
        name: "نموذج رقم 40 - طلب اشتراك مؤمن عليه من أصحاب الأجور الحكمية",
        size: 152111,
      },
      {
        id: "1Pka0uY4T5MWlaZQbK7EaUJ5h5_X4hWQ5",
        fileName: "32_نموذج رقم 46 - طلب بيان عن حالة تأمينية أو بيان معاش.pdf",
        name: "نموذج رقم 46 - طلب بيان عن حالة تأمينية أو بيان معاش",
        size: 112283,
      },
      {
        id: "18oAP3OvtYl7RUV0qCP_mSy2vdrQbgq-7",
        fileName:
          "33_نموذج رقم 72 - طلب تعديل فئة دخل الاشتراك لأصحاب الأعمال والعاملين بالخارج.pdf",
        name: "نموذج رقم 72 - طلب تعديل فئة دخل الاشتراك لأصحاب الأعمال والعاملين بالخارج",
        size: 139967,
      },
      {
        id: "13zapuTzfrRL31rSadGzHXvug8iXGq5LT",
        fileName: "34_نموذج رقم 75 - طلب تعديل بيانات تغطية للمؤمن عليه.pdf",
        name: "نموذج رقم 75 - طلب تعديل بيانات تغطية للمؤمن عليه",
        size: 109439,
      },
      {
        id: "19gxGrRjgzsLK94xcWQ3Gs40i2oFuJFZ8",
        fileName:
          "35_نموذج رقم 75 مكرر - طلب تعديل بيانات تغطية للمؤمن عليه (إضافة أو تعديل أجر).pdf",
        name: "نموذج رقم 75 مكرر - طلب تعديل بيانات تغطية للمؤمن عليه (إضافة أو تعديل أجر)",
        size: 107689,
      },
      {
        id: "14KscaX4YTTA1i2QuDBssxIZbHjKhlE0Z",
        fileName:
          "36_طلب تجديد رخصة قيادة سيارة أو بطاقة مقاولات أو بطاقة صيد.pdf",
        name: "طلب تجديد رخصة قيادة سيارة أو بطاقة مقاولات أو بطاقة صيد",
        size: 287660,
      },
      {
        id: "1SZZe_DWaw75Tp7KReEjM8wNRe1ZDlIeT",
        fileName: "37_طلب استخراج شهادة الأجور الحكمية.pdf",
        name: "طلب استخراج شهادة الأجور الحكمية",
        size: 106685,
      },
    ],
  },
  {
    order: 5,
    id: "leave",
    folderId: "1J-wnPgJLCVmgL2s2wrH27nxdt4x9wviy",
    title: "الإجازات",
    description:
      "الاشتراك أثناء الإجازات الخاصة والعمل بالخارج والإعارة وتسجيل مدد الإجازة أو تعديلها.",
    forms: [
      {
        id: "14aiWphWKhdviZVFf1i1ZxxJ7i27pdT9Z",
        fileName:
          "38_نموذج رقم 19 - إقرار بالرغبة في الاشتراك عن مدة الإجازة الخاصة لغير العمل.pdf",
        name: "نموذج رقم 19 - إقرار بالرغبة في الاشتراك عن مدة الإجازة الخاصة لغير العمل",
        size: 136262,
      },
      {
        id: "12pOEWCn4Wbjn56FjeKwYnMP1kB_oH4Yy",
        fileName:
          "39_نموذج رقم 19 مكرر - إقرار بالرغبة في الاشتراك عن مدة الإجازة الخاصة لغير العمل للمستحقين.pdf",
        name: "نموذج رقم 19 مكرر - إقرار بالرغبة في الاشتراك عن مدة الإجازة الخاصة لغير العمل للمستحقين",
        size: 114816,
      },
      {
        id: "1YHzzlpJh0MDnqHSHu2an4gl1Pbb-W3yJ",
        fileName: "40_نموذج رقم 73 - طلب تقسيط مبالغ مستحقة (إجازات).pdf",
        name: "نموذج رقم 73 - طلب تقسيط مبالغ مستحقة (إجازات)",
        size: 126303,
      },
      {
        id: "1remssRO--u-mkReoi1OtU2vbdGGO98yb",
        fileName:
          "41_طلب تسجيل أو تعديل أو إنهاء بيانات إجازة خاصة للعمل بالخارج أو إعارة خارجية.pdf",
        name: "طلب تسجيل أو تعديل أو إنهاء بيانات إجازة خاصة للعمل بالخارج أو إعارة خارجية",
        size: 336566,
      },
      {
        id: "1bNZNQprb-HUgeGBAIhmLJtqADTws0stl",
        fileName:
          "42_طلب تسجيل أو تعديل أو إنهاء بيانات إجازة خاصة لغير العمل.pdf",
        name: "طلب تسجيل أو تعديل أو إنهاء بيانات إجازة خاصة لغير العمل",
        size: 302455,
      },
      {
        id: "1CPJX331G21YTyOLQmAEPj7JD4HtSCQFK",
        fileName: "43_طلب تقسيط إجازة خاصة للعمل بالخارج أو إعارة خارجية.pdf",
        name: "طلب تقسيط إجازة خاصة للعمل بالخارج أو إعارة خارجية",
        size: 293262,
      },
    ],
  },
  {
    order: 6,
    id: "contracting",
    folderId: "1-QLXbkIPz3ngysNZ8oeSVhwtLf01_qmo",
    title: "المقاولات",
    description:
      "إخطارات عمليات المقاولات، بياناتها، الاعتراضات والمنازعات الفنية.",
    forms: [
      {
        id: "1R065VSFsD2nwjq-yM_sRfDB6xksxEFdZ",
        fileName: "44_نموذج رقم 45 - إخطار عن عملية مقاولة.pdf",
        name: "نموذج رقم 45 - إخطار عن عملية مقاولة",
        size: 99768,
      },
      {
        id: "1akvD9-RJ5gEDdY4XHfnOWOKV2UUZ0LHk",
        fileName:
          "45_نموذج رقم 66 - طلب اعتراض على النسبة المقدرة من عملية مقاولة.pdf",
        name: "نموذج رقم 66 - طلب اعتراض على النسبة المقدرة من عملية مقاولة",
        size: 300858,
      },
      {
        id: "1S4zcEh15ie9fE3vlLhel_DuKbaMoXGZk",
        fileName:
          "46_نموذج رقم 67 - طلب اعتراض على قرار اللجنة الفنية للمقاولات (فحص المنازعات).pdf",
        name: "نموذج رقم 67 - طلب اعتراض على قرار اللجنة الفنية للمقاولات (فحص المنازعات)",
        size: 116990,
      },
      {
        id: "12FHTDMBEl9jQW9OnNOgeRC39OkoIZmrO",
        fileName: "47_طلب تسجيل مستخلص.pdf",
        name: "طلب تسجيل مستخلص",
        size: 297915,
      },
    ],
  },
  {
    order: 7,
    id: "benefits",
    folderId: "1NzaDs7v92LA8sI4PaKFSj28mTZolPeDD",
    title: "المزايا التأمينية",
    description:
      "إصابات العمل والبطالة والمعاشات والمنح والتعويضات والطلبات الطبية وحقوق المستفيدين.",
    forms: [
      {
        id: "1WONzZ1Nr52Sltul_TL8EOo2Or7RATb6r",
        fileName: "48_نموذج رقم 20 - طلب صرف مستحقات تأمينية.pdf",
        name: "نموذج رقم 20 - طلب صرف مستحقات تأمينية",
        size: 132302,
      },
      {
        id: "1bj_7ZjQv0Gmz3FRXhdlCqeIfCcZOSbNN",
        fileName: "49_نموذج رقم 22 - إخطار وقوع إصابة عمل.pdf",
        name: "نموذج رقم 22 - إخطار وقوع إصابة عمل",
        size: 137066,
      },
      {
        id: "1NEingKj0fMFrepkLKQhUC_60CPxNCbDh",
        fileName: "50_نموذج رقم 23 - إخطار عن وقوع إصابة عمل خارج البلاد.pdf",
        name: "نموذج رقم 23 - إخطار عن وقوع إصابة عمل خارج البلاد",
        size: 97587,
      },
      {
        id: "1vDT3E8BVaR7uxmIVWK8O_VOgmsQaIZSh",
        fileName: "51_نموذج رقم 24 - إخطار وقوع إصابة عمل ناتجة عن الإجهاد.pdf",
        name: "نموذج رقم 24 - إخطار وقوع إصابة عمل ناتجة عن الإجهاد",
        size: 105945,
      },
      {
        id: "1iW4AjT_DJ9ehWtnA-3udVPEKiV31gNIr",
        fileName: "52_نموذج رقم 25 - طلب عرض على لجنة التحكيم الطبي.pdf",
        name: "نموذج رقم 25 - طلب عرض على لجنة التحكيم الطبي",
        size: 92979,
      },
      {
        id: "1KwRC3jN38gCLv-hYtRZs9_BLeICwK0WH",
        fileName: "53_نموذج رقم 26 - طلب صرف تعويض بطالة.pdf",
        name: "نموذج رقم 26 - طلب صرف تعويض بطالة",
        size: 72792,
      },
      {
        id: "1VAubo9pzzK1muiqzZ9SAplJ1Ph41Lw6b",
        fileName:
          "54_نموذج رقم 28 - طلب صرف الحقوق التأمينية لحالات المستفيدين.pdf",
        name: "نموذج رقم 28 - طلب صرف الحقوق التأمينية لحالات المستفيدين",
        size: 159732,
      },
      {
        id: "1QTduMpbPzkx5Dm0iYKD3xIvrX3ty1TYz",
        fileName:
          "55_نموذج رقم 29 - طلب صرف الحقوق التأمينية للإخوة والأخوات.pdf",
        name: "نموذج رقم 29 - طلب صرف الحقوق التأمينية للإخوة والأخوات",
        size: 354109,
      },
      {
        id: "13nVamok89OYdnetph7xjikF5rV1b7TN6",
        fileName:
          "56_نموذج رقم 30 - طلب صرف المعاش لحالات الاستحقاق بعد وفاة المؤمن عليه أو صاحب المعاش.pdf",
        name: "نموذج رقم 30 - طلب صرف المعاش لحالات الاستحقاق بعد وفاة المؤمن عليه أو صاحب المعاش",
        size: 105751,
      },
      {
        id: "1MQRymWQr1kqPErMuXO_W5ak3OXqwB4ej",
        fileName:
          "57_نموذج رقم 31 - طلب صرف تعويض الأجر ومصاريف الانتقال في حالة الإصابة أو المرض.pdf",
        name: "نموذج رقم 31 - طلب صرف تعويض الأجر ومصاريف الانتقال في حالة الإصابة أو المرض",
        size: 105174,
      },
      {
        id: "19yae6gnEM9daPvOkEE-gLNfV7B1OumJI",
        fileName: "58_نموذج رقم 32 - طلب صرف منحة (زواج أو قطع).pdf",
        name: "نموذج رقم 32 - طلب صرف منحة (زواج أو قطع)",
        size: 113984,
      },
      {
        id: "1yxcyyOeRKHSWVCntWQQ4vi4wTnqVZWcU",
        fileName:
          "59_نموذج رقم 36 - إقرار بحدوث تغيير في شروط استحقاق المعاش.pdf",
        name: "نموذج رقم 36 - إقرار بحدوث تغيير في شروط استحقاق المعاش",
        size: 113027,
      },
      {
        id: "1op6OkT6wkIxHQYQUuYKVdSzoQuGCNwQF",
        fileName: "60_نموذج رقم 46 - طلب بيان عن حالة تأمينية أو بيان معاش.pdf",
        name: "نموذج رقم 46 - طلب بيان عن حالة تأمينية أو بيان معاش",
        size: 112283,
      },
      {
        id: "1cis1_EKy2t-MDkyZqAhOQyhvuHjgJB8G",
        fileName:
          "61_نموذج رقم 49 - طلب تعديل قائم بالصرف أو جهة صرف المعاش.pdf",
        name: "نموذج رقم 49 - طلب تعديل قائم بالصرف أو جهة صرف المعاش",
        size: 100030,
      },
      {
        id: "1uJWbEJwSIywyamgHBKv0rfjRVmc70RTE",
        fileName:
          "62_نموذج رقم 52 - إقرار بعدم الالتحاق بعمل أو مزاولة مهنة أو الحصول على معاش آخر.pdf",
        name: "نموذج رقم 52 - إقرار بعدم الالتحاق بعمل أو مزاولة مهنة أو الحصول على معاش آخر",
        size: 98179,
      },
      {
        id: "18-tTEn5UnmKgaOXKpevX1rFvj0uow1PI",
        fileName:
          "63_نموذج رقم 53 - إقرار بعدم زواج البنت أو الأخت منذ الطلاق أو الترمل.pdf",
        name: "نموذج رقم 53 - إقرار بعدم زواج البنت أو الأخت منذ الطلاق أو الترمل",
        size: 96705,
      },
      {
        id: "1q3uR3BGSkB3RjWDDSp2dGv0Qi8QXF0z_",
        fileName: "64_نموذج رقم 56 - طلب صرف المستحقات الموقوفة أو المعلاة.pdf",
        name: "نموذج رقم 56 - طلب صرف المستحقات الموقوفة أو المعلاة",
        size: 108496,
      },
      {
        id: "1ecWl7BYMdnXmta0c7Cv-mZs3nBkrFGtW",
        fileName:
          "65_نموذج رقم 58 - طلب تحويل للكشف الطبي لإثبات حالة العجز (مرضي أو إصابي).pdf",
        name: "نموذج رقم 58 - طلب تحويل للكشف الطبي لإثبات حالة العجز (مرضي أو إصابي)",
        size: 165184,
      },
      {
        id: "1ibCOU5z5r2qW-852OgQIrL443v3UHsxu",
        fileName:
          "66_نموذج رقم 59 - طلب العرض على لجنة عدم وجود عمل آخر لدى صاحب العمل أو التظلم منه.pdf",
        name: "نموذج رقم 59 - طلب العرض على لجنة عدم وجود عمل آخر لدى صاحب العمل أو التظلم منه",
        size: 255617,
      },
      {
        id: "1pbAp-ZOFDHXgpdRR6yLfHWAqpPbIiC2E",
        fileName:
          "67_نموذج رقم 62 - طلب التظلم من قرار لجنة الإجهاد والإرهاق من العمل.pdf",
        name: "نموذج رقم 62 - طلب التظلم من قرار لجنة الإجهاد والإرهاق من العمل",
        size: 276847,
      },
      {
        id: "1_cSN8saMsg4spmnxW6DIUKuv2FboupqC",
        fileName: "68_نموذج رقم 63 - طلب صرف إعانة عجز.pdf",
        name: "نموذج رقم 63 - طلب صرف إعانة عجز",
        size: 277258,
      },
      {
        id: "14hBfCf6p0HLqLVhsxVovG4tF1r61MtWf",
        fileName: "69_نموذج رقم 68 - طلب العرض على لجنة فحص المنازعات.pdf",
        name: "نموذج رقم 68 - طلب العرض على لجنة فحص المنازعات",
        size: 90289,
      },
      {
        id: "1q9w7Je_B5GIkR0c_7tw9gjuPJ7j6Hgs3",
        fileName: "70_طلب العرض على اللجنة الطبية.pdf",
        name: "طلب العرض على اللجنة الطبية",
        size: 113289,
      },
      {
        id: "1hkIjFrEHYDeDyGha3hJXXP8ELymigFW9",
        fileName: "71_طلب منح معاش استثنائي أو تحسين المعاش بصفة استثنائية.pdf",
        name: "طلب منح معاش استثنائي أو تحسين المعاش بصفة استثنائية",
        size: 306733,
      },
    ],
  },
  {
    order: 8,
    id: "health-insurance",
    folderId: "16FmCJnAP9Ceik8sjXcKMXOgpz0oCE8fy",
    title: "التأمين الصحي",
    description: "طلبات الانتفاع بالتأمين الصحي للفئات غير المستمرة بالخدمة.",
    forms: [
      {
        id: "12MKFdxWqe--WDDfJ0ar3j40G16hbri1L",
        fileName: "72_طلب الانتفاع بالتأمين الصحي لغير المستمرين بالخدمة.pdf",
        name: "طلب الانتفاع بالتأمين الصحي لغير المستمرين بالخدمة",
        size: 305529,
      },
    ],
  },
  {
    order: 9,
    id: "customer-accounts",
    folderId: "1Dhru_CbibvKU8CeMFG88UHqRXAopf2V1",
    title: "حسابات العملاء",
    description:
      "التقسيط، أداء القيمة الحالية، استرداد الأرصدة الدائنة أو تحويلها.",
    forms: [
      {
        id: "1TSd3lx6DseHcCzURfVNMhRG1EHajR8kA",
        fileName: "73_نموذج رقم 74 - طلب أداء القيمة الحالية للأقساط.pdf",
        name: "نموذج رقم 74 - طلب أداء القيمة الحالية للأقساط",
        size: 84891,
      },
      {
        id: "1lm-cJocWbMb7xBP_5RpWp3eztDXd6TIU",
        fileName: "74_نموذج رقم 78 - طلب استرداد أو تحويل الرصيد الدائن.pdf",
        name: "نموذج رقم 78 - طلب استرداد أو تحويل الرصيد الدائن",
        size: 84428,
      },
      {
        id: "1RgcfhqOcuEmM_Kjh4OzlQCiSuszVBswR",
        fileName: "75_نموذج رقم 73 - طلب تقسيط مبالغ مستحقة (حسابات).pdf",
        name: "نموذج رقم 73 - طلب تقسيط مبالغ مستحقة (حسابات)",
        size: 86174,
      },
    ],
  },
  {
    order: 10,
    id: "citizen-services",
    folderId: "1X6q5tabt3ju8tP53FMUw3PZlQdJnCTnl",
    title: "خدمة المواطنين",
    description: "النماذج المخصصة لتقديم الشكاوى ومتابعة خدمات المواطنين.",
    forms: [
      {
        id: "1uMPy52PJihPhgg29CI0FtluwG5Stml_9",
        fileName: "76_طلب تقديم شكوى.pdf",
        name: "طلب تقديم شكوى",
        size: 116155,
      },
    ],
  },
  {
    order: 11,
    id: "administrative-seizure",
    folderId: "1t3fgY4Ho5zheqx5rSqzKaZ8PGJtoW904",
    title: "الحجز الإداري",
    description: "طلبات التصالح المرتبطة بالجنح والحجز الإداري.",
    forms: [
      {
        id: "1DjmvpU9ecPGNyHjb9XQJOCQKlLzwFtBK",
        fileName: "77_نموذج رقم 70 - طلب التصالح في قيمة الجنحة.pdf",
        name: "نموذج رقم 70 - طلب التصالح في قيمة الجنحة",
        size: 113780,
      },
    ],
  },
];

export const insuranceFormsCount = insuranceFormCategories.reduce(
  (total, category) => total + category.forms.length,
  0
);

