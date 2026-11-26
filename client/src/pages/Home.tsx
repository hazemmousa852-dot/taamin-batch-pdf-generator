// Design reminder: this page is a neo-editorial registry desk—warm paper surfaces, amber actions, charcoal ink, and document-first hierarchy.

import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import { addDeclarationSheet, readDeclarations, validateDeclarationEstablishments, createDeclarationPdf, type Declaration } from "@/lib/declaration";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  ArrowDownToLine,
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  CloudUpload,
  Download,
  FileSpreadsheet,
  FileText,
  Hash,
  LayoutDashboard,
  Library,
  Loader2,
  Menu,
  MoreHorizontal,
  PlayCircle,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createMergedPdf,
  createZip,
  downloadBlob,
  fillPdf,
  safeFileName,
} from "@/lib/pdf";
import { createS2CrmWorkbook, isS2CrmComplete, sortS2CrmRecords } from "@/lib/crm";
import { buildForm31Workbook } from "@/lib/form31xlsx";
import {
  EXCEL_HEADERS,
  CODED_OPTIONS,
  carryForwardShared,
  FORM31_LEGACY_SHEET_NAMES,
  FORM31_SHEET_NAME,
  filledCount,
  formatDateForManualInput,
  makeEmptyRecord,
  mapExcelRow,
  normalizeDigits,
  parseManualDateInput,
  recordStatus,
  relevantFieldCount,
  validateRecord,
  type PersonRecord,
  TEMPLATE_LABELS,
  type TemplateId,
} from "@/lib/form";

const ASSET_BASE = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const assetUrl = (name: string) => `${ASSET_BASE}assets/${name}`;
const MARK_URL = "https://hazemmousa852-dot.github.io/marjaak-alqanuni/brand/logo-512.png";
const PAPER_URL = assetUrl("taamin-paper-surface.webp");
const RIBBON_URL = assetUrl("taamin-spreadsheet-ribbon.webp");
const FORM_URL = assetUrl("taamin-form-preview.webp");
const S6_PREVIEW_URL = assetUrl("taamin-s6-preview.png");
const FORM31_PREVIEW_URL = assetUrl("taamin-form31-preview.png");
const FormsLibrary = lazy(() => import("@/components/FormsLibrary"));
GlobalWorkerOptions.workerSrc = workerSrc;

type EditableKey = Exclude<keyof PersonRecord, "id">;
type Mode = "manual" | "bulk";
type WorkspaceView = "builder" | "library";

type FieldSpec = {
  key: EditableKey;
  label: string;
  placeholder?: string;
  type?: "text" | "date" | "number" | "email";
  wide?: boolean;
};

type FieldGroup = {
  id: string;
  number: string;
  title: string;
  note: string;
  icon: typeof UserRound;
  fields: FieldSpec[];
};

// ملاحظة: رقم القسم الظاهر في الواجهة يُحسب تلقائيًا حسب الأقسام التي تظهر في
// القالب المختار (انظر availableGroups)، وقيم number هنا للتوثيق فقط.
const fieldGroups: FieldGroup[] = [
  {
    id: "identity",
    number: "01",
    title: "بيانات المؤمن عليه",
    note: "المعلومات الأساسية كما ستظهر في بداية النموذج",
    icon: UserRound,
    fields: [
      { key: "insuredName", label: "اسم المؤمن عليه", placeholder: "اكتب الاسم رباعيًا" },
      { key: "nationalId", label: "الرقم القومي", placeholder: "14 رقمًا", type: "number" },
      { key: "insuranceNumber", label: "الرقم التأميني", placeholder: "رقم الملف التأميني", type: "number" },
      { key: "birthDate", label: "تاريخ الميلاد", placeholder: "يوم / شهر / سنة", type: "date" },
      { key: "gender", label: "النوع", placeholder: "ذكر / أنثى" },
      { key: "category", label: "الفئة", placeholder: "اختر الفئة" },
    ],
  },
  {
    id: "form31",
    number: "06",
    title: "بيانات الإصابة / المرض",
    note: "حقول نموذج 31: تواريخ الإصابة والإجازة المرضية والبيانات التكميلية",
    icon: ClipboardList,
    fields: [
      { key: "injuryDate", label: "تاريخ الإصابة", placeholder: "في حالات الإصابة فقط", type: "date" },
      { key: "companion", label: "هل يوجد مرافق", placeholder: "اختر الإجابة" },
      { key: "sickLeaveStartDate", label: "تاريخ بداية الإجازة المرضي", placeholder: "يوم/شهر/سنة", type: "date" },
      { key: "sickLeaveEndDate", label: "تاريخ نهاية الإجازة المرضي", placeholder: "يوم/شهر/سنة", type: "date" },
      { key: "travelExpenses", label: "هل توجد مصاريف انتقال", placeholder: "اختر الإجابة" },
      { key: "treatmentPlace", label: "العلاج يتم داخل أم خارج البلاد", placeholder: "اختر الإجابة" },
      { key: "wagePaymentMethod", label: "طريقة أداء الأجر", placeholder: "مثال: بالحساب البنكي / نقدًا" },
      { key: "otherLine1", label: "بيانات أخرى 1", placeholder: "اختياري", wide: true },
      { key: "otherLine2", label: "بيانات أخرى 2", placeholder: "اختياري", wide: true },
      { key: "otherLine3", label: "بيانات أخرى 3", placeholder: "اختياري", wide: true },
      { key: "signatureName", label: "الاسم أسفل توقيع مقدم الطلب", placeholder: "اتركه فارغًا لاستخدام اسم مقدم الطلب", wide: true },
    ],
  },
  {
    id: "work",
    number: "02",
    title: "بيانات العمل والاشتراك",
    note: "الحقل الذي يربط الشخص بالمنشأة والتغطية التأمينية",
    icon: BriefcaseBusiness,
    fields: [
      { key: "establishmentName", label: "اسم المنشأة", placeholder: "اسم الشركة أو المنشأة" },
      { key: "establishmentNumber", label: "رقم المنشأة", placeholder: "رقم المنشأة", type: "number" },
      { key: "establishmentType", label: "نوع المنشأة", placeholder: "اختر نوع المنشأة" },
      { key: "office", label: "المكتب", placeholder: "مكتب التأمينات" },
      { key: "profession", label: "المهنة", placeholder: "المسمى الوظيفي" },
      { key: "professionCode", label: "كود المهنة", placeholder: "الكود" },
      { key: "sector", label: "القطاع", placeholder: "القطاع التابع له" },
      { key: "qualification", label: "المؤهل", placeholder: "المؤهل الدراسي" },
      { key: "startDate", label: "تاريخ بدء الاشتراك", placeholder: "تاريخ البدء", type: "date" },
      { key: "contributionCode", label: "كود الاشتراك", placeholder: "كود الاشتراك" },
      { key: "workType", label: "نوع المدة", placeholder: "نوع المدة" },
      { key: "medicalExam", label: "الكشف الطبي الابتدائي", placeholder: "نعم / لا" },
      { key: "taxRegistrationNumber", label: "رقم التسجيل الضريبي", placeholder: "اكتب الرقم أو النص كما تريد" },
      { key: "commercialRegistrationNumber", label: "رقم السجل التجاري", placeholder: "رقم السجل التجاري", type: "number" },
      { key: "unifiedCommercialRegistrationNumber", label: "رقم السجل التجاري الموحد", placeholder: "رقم السجل التجاري الموحد", type: "number" },
    ],
  },
  {
    id: "wage",
    number: "03",
    title: "الأجر والعجز",
    note: "الأرقام تُحفظ كما أدخلتها وتُنسخ إلى خانات النموذج",
    icon: Hash,
    fields: [
      { key: "basicWage", label: "أجر / دخل الاشتراك", placeholder: "0.00", type: "number" },
      { key: "variableWage", label: "الأجر المتغير", placeholder: "0.00", type: "number" },
      { key: "totalWage", label: "الأجر الشامل", placeholder: "0.00", type: "number" },
      { key: "monthlyWage", label: "أجر الاشتراك الشهري للمصاب (نموذج 31)", placeholder: "0.00", type: "number" },
      { key: "increaseDate", label: "تاريخ بداية العجز (خانة مستقلة - اختياري)", placeholder: "يوم/شهر/سنة، مثال 31/08/2026", type: "date" },
      { key: "increasePercent", label: "نسبة العجز (اختياري)", placeholder: "اتركها فارغة إن لم توجد", type: "number" },
    ],
  },
  {
    id: "address",
    number: "04",
    title: "العنوان والتواصل",
    note: "بيانات محل الإقامة وجهة العمل والتواصل",
    icon: Building2,
    fields: [
      { key: "country", label: "الجنسية", placeholder: "مثال: مصري" },
      { key: "city", label: "المدينة", placeholder: "المدينة" },
      { key: "governorate", label: "المحافظة", placeholder: "المحافظة" },
      { key: "buildingNumber", label: "رقم العقار", placeholder: "رقم العقار", type: "number" },
      { key: "district", label: "الشياخة / القرية (اختياري)", placeholder: "اتركها فارغة إن لم توجد" },
      { key: "street", label: "الشارع", placeholder: "اسم الشارع" },
      { key: "center", label: "القسم / المركز", placeholder: "القسم أو المركز" },
      { key: "phone", label: "التليفون", placeholder: "رقم الهاتف", type: "number" },
      { key: "email", label: "البريد الإلكتروني", placeholder: "name@company.com", type: "email" },
      { key: "employer", label: "جهة العمل", placeholder: "جهة العمل" },
      { key: "releaseDate", label: "تحريرًا في", placeholder: "تاريخ التحرير", type: "date" },
    ],
    },
  {
    id: "s6",
    number: "05",
    title: "بيانات مقدم الطلب",
    note: "بيانات مقدم الطلب وحقول انتهاء الاشتراك في نموذج س6",
    icon: FileText,
    fields: [
      { key: "applicantName", label: "مقدم الطلب", placeholder: "اسم مقدم الطلب" },
      { key: "applicantRole", label: "صفة مقدم الطلب", placeholder: "صاحب العمل / المسؤول" },
      { key: "applicantInsuranceNumber", label: "الرقم التأميني لمقدم الطلب", placeholder: "الرقم التأميني", type: "number" },
      { key: "applicantPhone", label: "رقم تليفون مقدم الطلب", placeholder: "رقم الهاتف", type: "number" },
      { key: "applicantNationalId", label: "الرقم القومي لمقدم الطلب", placeholder: "الرقم القومي", type: "number" },
      { key: "manager", label: "اسم المدير المسؤول", placeholder: "الاسم الذي سيظهر في الإقرار" },
      { key: "declarationRole", label: "الصفة في الإقرار", placeholder: "مثال: المدير المسؤول" },
      { key: "noticeDate", label: "تاريخ الإخطار", placeholder: "تاريخ أعلى الصفحة", type: "date" },
      { key: "endDate", label: "تاريخ انتهاء الاشتراك", placeholder: "تاريخ الانتهاء", type: "date" },
      { key: "endReason", label: "سبب انتهاء الاشتراك", placeholder: "سبب الانتهاء" },
      { key: "hireDate", label: "تاريخ الالتحاق (س2)", placeholder: "اختياري", type: "date" },
      { key: "receiptNumber", label: "رقم وصل الخطاب المسجل بعلم الوصول (س6)", placeholder: "اختياري" },
      { key: "receiptDate", label: "تاريخ وصل الخطاب المسجل (س6)", placeholder: "اختياري", type: "date" },
      { key: "insuredSignDate", label: "تاريخ توقيع المؤمن عليه (س6)", placeholder: "اختياري", type: "date" },
      { key: "managerSignDate", label: "تاريخ توقيع المدير المسؤول (س6)", placeholder: "اختياري", type: "date" },
      { key: "signatureVerifier", label: "اسم القائم بمطابقة التوقيع (س6)", placeholder: "اختياري" },
      { key: "disputeManagerSignDate", label: "تاريخ توقيع المدير المسؤول في حالة النزاع (س6)", placeholder: "اختياري", type: "date" },
      { key: "disputeInsuredSignDate", label: "تاريخ توقيع المؤمن عليه في حالة النزاع (س6)", placeholder: "اختياري", type: "date" },
      { key: "applicantSignDate", label: "تاريخ توقيع مقدم الطلب (س6)", placeholder: "اختياري", type: "date" },
      { key: "signatureMatchDate", label: "تاريخ مطابقة التوقيع (س1)", placeholder: "اختياري", type: "date" },
      { key: "address", label: "العنوان", placeholder: "العنوان بالتفصيل", wide: true },
    ],
  },
];

// Only show fields that have a verified destination in the selected official PDF.
// This prevents users from entering data that would never appear in the export.
/** ترتيب أقسام الإدخال الظاهرة في كل قالب (الأقسام غير المذكورة تبقى بترتيبها الأصلي). */
const TEMPLATE_GROUP_ORDER: Partial<Record<TemplateId, string[]>> = {
  // في نموذج 31 تأتي بيانات مقدم الطلب قبل بيانات العمل والأجر، مطابقةً لترتيب النموذج المطبوع
  s31: ["identity", "form31", "s6", "work", "wage", "address"],
};

const TEMPLATE_FIELDS: Record<TemplateId, Set<EditableKey>> = {
  s1: new Set<EditableKey>([
    "releaseDate", "signatureMatchDate", "insuredName", "nationalId", "insuranceNumber", "category", "country", "establishmentName",
    "establishmentNumber", "establishmentType", "office", "profession", "sector", "qualification", "startDate", "contributionCode",
    "workType", "medicalExam", "basicWage", "totalWage", "increaseDate", "increasePercent", "governorate",
    "buildingNumber", "district", "street", "center", "phone", "address", "applicantName", "applicantRole", "applicantInsuranceNumber", "applicantPhone", "applicantNationalId",
  ]),
  s6: new Set<EditableKey>(["receiptNumber","receiptDate","insuredSignDate","managerSignDate","signatureVerifier","disputeManagerSignDate","disputeInsuredSignDate","applicantSignDate",
    "insuredName", "nationalId", "insuranceNumber", "establishmentName", "establishmentNumber", "office",
    "applicantName", "applicantRole", "applicantInsuranceNumber", "applicantPhone", "applicantNationalId", "endDate", "endReason", "address",
  ]),
  s31: new Set<EditableKey>([
    "insuredName", "nationalId", "insuranceNumber",
    "injuryDate", "companion", "sickLeaveStartDate", "sickLeaveEndDate",
    "travelExpenses", "treatmentPlace", "wagePaymentMethod", "monthlyWage",
    "otherLine1", "otherLine2", "otherLine3", "signatureName", "releaseDate",
    "office", "establishmentName", "establishmentNumber",
    "applicantName", "applicantRole", "applicantInsuranceNumber", "applicantPhone", "applicantNationalId",
  ]),
  s2: new Set<EditableKey>(["hireDate",
    "office", "establishmentNumber", "noticeDate", "applicantName", "applicantRole", "applicantNationalId",
    "applicantInsuranceNumber", "applicantPhone", "taxRegistrationNumber", "establishmentName", "sector",
    "commercialRegistrationNumber", "unifiedCommercialRegistrationNumber", "manager", "declarationRole", "releaseDate",
    "insuredName", "insuranceNumber", "nationalId", "startDate", "basicWage", "totalWage",
  ]),
};
const IDENTIFIER_FIELDS = new Set<EditableKey>([
  "nationalId", "applicantNationalId", "insuranceNumber", "applicantInsuranceNumber", "establishmentNumber",
  "professionCode", "phone", "applicantPhone", "buildingNumber",
  "commercialRegistrationNumber", "unifiedCommercialRegistrationNumber",
]);
const SHARED_EXCEL_FIELDS = new Set<EditableKey>([
  "office", "establishmentName", "establishmentNumber", "establishmentType", "address",
  "applicantName", "applicantRole", "applicantInsuranceNumber", "applicantPhone", "applicantNationalId",
  "noticeDate", "taxRegistrationNumber", "commercialRegistrationNumber", "unifiedCommercialRegistrationNumber", "manager", "declarationRole", "releaseDate",
]);
type UiOption = { value: string; label: string };
const plainOptions = (values: string[]): UiOption[] => values.map((value) => ({ value, label: value }));
const SELECT_OPTIONS: Partial<Record<EditableKey, UiOption[]>> = {
  category: plainOptions(["عاملين لدى الغير", "أصحاب أعمال لهم منشآت", "العاملين بالمخابز"]),
  medicalExam: plainOptions(["نعم", "لا"]),
  companion: plainOptions(["نعم", "لا"]),
  travelExpenses: plainOptions(["نعم", "لا"]),
  treatmentPlace: plainOptions(["داخل البلاد", "خارج البلاد"]),
  establishmentType: plainOptions(["نمطي", "سيارة", "مركب صيد", "مخابز بلدية"]),
  gender: plainOptions(["ذكر", "أنثى"]),
  sector: CODED_OPTIONS.sector,
  contributionCode: CODED_OPTIONS.contributionCode,
  workType: CODED_OPTIONS.workType,
};
const EXPLICITLY_OPTIONAL_FIELDS = new Set<EditableKey>([
  "sector", "contributionCode", "workType", "country", "city", "governorate",
  "buildingNumber", "district", "street", "center", "address",
]);

function excelNote(key: EditableKey, label: string) {
  const coded = (CODED_OPTIONS as Partial<Record<EditableKey, UiOption[]>>)[key];
  if (coded) return `${label}: اختر من القائمة. سيستخدم البرنامج الرقم الموجود قبل الوصف فقط. هذا الحقل اختياري.`;
  if (/Date$/.test(key) || key === "noticeDate" || key === "releaseDate") return `${label}: أدخل التاريخ بصيغة يوم/شهر/سنة، مثال 31/08/2026.`;
  if (["nationalId", "applicantNationalId"].includes(key)) return `${label}: اكتب 14 رقمًا بدون مسافات.`;
  if (["insuranceNumber", "applicantInsuranceNumber", "establishmentNumber"].includes(key)) return `${label}: اكتب الرقم كما هو بدون فواصل.`;
  if (["country", "city", "governorate", "buildingNumber", "district", "street", "center", "address"].includes(key)) return `${label}: بيانات العنوان اختيارية ويمكن تركها فارغة.`;
  return `${label}: اكتب القيمة التي تريد ظهورها في النموذج، ويمكن ترك الحقول غير المطلوبة فارغة.`;
}

async function addExcelGuidance(data: ArrayBuffer, peopleColumns: Array<{ key: keyof PersonRecord }>, rowCount: number) {
  const zip = await JSZip.loadAsync(data);
  for (const sheetPath of ["xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml"]) {
    const entry = zip.file(sheetPath);
    if (!entry) continue;
    let xml = await entry.async("string");
    xml = xml.replace(/<sheetView([^>]*)>/, (opening) => xml.includes("<pane ") ? opening : `${opening}<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>`);
    zip.file(sheetPath, xml);
  }
  const peopleEntry = zip.file("xl/worksheets/sheet2.xml");
  if (peopleEntry) {
    let xml = await peopleEntry.async("string");
    const validations: string[] = [];
    const listColumns: Record<string, { column: string; length: number }> = {
      sector: { column: "A", length: CODED_OPTIONS.sector.length },
      contributionCode: { column: "B", length: CODED_OPTIONS.contributionCode.length },
      workType: { column: "C", length: CODED_OPTIONS.workType.length },
    };
    peopleColumns.forEach((item, index) => {
      const list = listColumns[item.key];
      if (!list) return;
      const column = XLSX.utils.encode_col(index);
      validations.push(`<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="قيمة غير صحيحة" error="اختر قيمة من القائمة" sqref="${column}2:${column}${rowCount + 1}"><formula1>'قوائم الأكواد'!$${list.column}$1:$${list.column}$${list.length}</formula1></dataValidation>`);
    });
    if (validations.length) {
      const node = `<dataValidations count="${validations.length}">${validations.join("")}</dataValidations>`;
      xml = xml.replace("</worksheet>", `${node}</worksheet>`);
      zip.file("xl/worksheets/sheet2.xml", xml);
    }
  }
  return zip.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
}
function initials(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("") || "—";
}

function statusClass(status: ReturnType<typeof recordStatus>) {
  if (status === "جاهز") return "status-ready";
  if (status === "ناقص" || status === "قابل للطباعة — غير مكتمل") return "status-warning";
  return "status-draft";
}

function DateFieldInput({ id, value, onChange, placeholder, invalid }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(() => formatDateForManualInput(value));
  const pickerRef = useRef<HTMLInputElement>(null);
  useEffect(() => setDisplayValue(formatDateForManualInput(value)), [value]);

  function handleTextChange(next: string) {
    const digits = normalizeDigits(next).replace(/\D/g, "").slice(0, 8);
    const masked = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join("/");
    setDisplayValue(masked);
    if (!masked) onChange("");
    const parsed = parseManualDateInput(masked);
    if (parsed) onChange(parsed);
  }

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    if (typeof picker.showPicker === "function") picker.showPicker();
    else picker.click();
  }

  return <div className="date-field-control">
    <Input
      id={id}
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={(event) => handleTextChange(event.target.value)}
      placeholder={placeholder || "يوم/شهر/سنة"}
      dir="ltr"
      maxLength={10}
      aria-invalid={invalid || (displayValue.length === 10 && !parseManualDateInput(displayValue))}
    />
    <button type="button" className="date-picker-button" onClick={openPicker} aria-label="اختيار التاريخ من التقويم">
      <CalendarDays size={15} />
    </button>
    <input
      ref={pickerRef}
      className="date-native-picker"
      type="date"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      tabIndex={-1}
      aria-hidden="true"
    />
  </div>;
}

function TutorialVideo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      className="mx-auto mb-5 max-w-[1230px] rounded-xl border border-[#e4e0d8] bg-white"
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer rounded-xl px-4 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">
        <PlayCircle className="me-2 inline-block align-middle text-[#926024]" size={20} aria-hidden="true" />
        شرح استخدام الأداة
      </summary>
      {isOpen && (
        <div className="px-4 pb-4">
          <p className="mb-3 text-sm">شاهد طريقة تجهيز نماذج التأمينات من Excel ومراجعتها قبل الطباعة.</p>
          <iframe
            className="block aspect-video min-h-[200px] w-full max-w-[720px] rounded-lg border-0"
            src="https://www.youtube.com/embed/M8ZcSEDCSOY"
            title="شرح استخدام أداة نموذجي من حازم موسى"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <a
            className="mt-3 inline-block text-sm font-semibold underline"
            href="https://youtu.be/M8ZcSEDCSOY"
            target="_blank"
            rel="noopener noreferrer"
          >
            مشاهدة على يوتيوب
          </a>
        </div>
      )}
    </details>
  );
}

export default function Home() {
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>(() =>
    window.location.hash === "#forms-library" ? "library" : "builder",
  );
  const [template, setTemplate] = useState<TemplateId>("s1");
  const [sharedRecords, setSharedRecords] = useState<PersonRecord[]>(() => [makeEmptyRecord()]);
  const [s2Records, setS2Records] = useState<PersonRecord[]>(() => [makeEmptyRecord()]);
  const [form31Records, setForm31Records] = useState<PersonRecord[]>(() => [makeEmptyRecord()]);
  // نموذج 31 له جدول سجلات مستقل عن س1/س6، تمامًا كما هو الحال في س2.
  const isDedicatedRecords = template === "s2" || template === "s31";
  const records = template === "s2" ? s2Records : template === "s31" ? form31Records : sharedRecords;
  const setRecords = template === "s2" ? setS2Records : template === "s31" ? setForm31Records : setSharedRecords;
  const [activeId, setActiveId] = useState(() => sharedRecords[0].id);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(sharedRecords.map((record) => record.id)));
  const [mode, setMode] = useState<Mode>("manual");
  const [activeGroup, setActiveGroup] = useState("identity");
  const [search, setSearch] = useState("");
  const [showIncompleteOnly, setShowIncompleteOnly] = useState(false);
  const [fileName, setFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewState, setPreviewState] = useState<"loading" | "ready" | "error">("loading");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeRecord = records.find((record) => record.id === activeId) ?? records[0];
  useEffect(() => {
    const syncViewWithHash = () => setWorkspaceView(window.location.hash === "#forms-library" ? "library" : "builder");
    window.addEventListener("hashchange", syncViewWithHash);
    return () => window.removeEventListener("hashchange", syncViewWithHash);
  }, []);

  const changeWorkspace = (view: WorkspaceView) => {
    setWorkspaceView(view);
    setSidebarOpen(false);
    const nextUrl = view === "library" ? `${window.location.pathname}${window.location.search}#forms-library` : `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", nextUrl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (workspaceView !== "builder") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPreviewState("loading");
      try {
        const data = await fillPdf(activeRecord, template);
        if (cancelled) return;
        const pdf = await getDocument({ data: new Uint8Array(data) }).promise;
        const page = await pdf.getPage(1);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 460;
        const viewport = page.getViewport({ scale: targetWidth / baseViewport.width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("تعذر تجهيز سطح المعاينة");
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        if (cancelled) return;
        setPreviewImage(canvas.toDataURL("image/png"));
        setPreviewState("ready");
      } catch (error) {
        console.error("PDF preview generation failed", error);
        if (!cancelled) setPreviewState("error");
      }
    }, 450);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [activeRecord, template, workspaceView]);
  const readyCount = records.filter((record) => recordStatus(record, template) === "جاهز").length;
  const draftCount = records.filter((record) => recordStatus(record, template) !== "جاهز").length;
  const activeIssues = useMemo(() => validateRecord(activeRecord, template), [activeRecord, template]);
  const issueByField = useMemo(() => new Map(activeIssues.map((issue) => [issue.key, issue.message])), [activeIssues]);
  const availableGroups = useMemo(() => fieldGroups
    .map((group) => ({ ...group, fields: group.fields.filter((field) => TEMPLATE_FIELDS[template].has(field.key)) }))
    .filter((group) => group.fields.length > 0)
    // ترتيب الأقسام ثم ترقيمها متسلسلًا حسب ما يظهر فعلًا في القالب المختار
    .sort((left, right) => {
      const order = TEMPLATE_GROUP_ORDER[template];
      if (!order) return 0;
      const leftIndex = order.indexOf(left.id);
      const rightIndex = order.indexOf(right.id);
      return (leftIndex < 0 ? order.length : leftIndex) - (rightIndex < 0 ? order.length : rightIndex);
    })
    .map((group, index) => ({ ...group, number: String(index + 1).padStart(2, "0") })), [template]);
  const incompleteRecords = useMemo(() => records.filter((record) => validateRecord(record, template).length > 0), [records, template]);
  const visibleRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ar-EG");
    const scoped = isDedicatedRecords && showIncompleteOnly ? incompleteRecords : records;
    if (!query) return scoped;
    return scoped.filter((record) =>
      [record.insuredName, record.nationalId, record.establishmentName]
        .join(" ")
        .toLocaleLowerCase("ar-EG")
        .includes(query),
    );
  }, [records, search, isDedicatedRecords, showIncompleteOnly, incompleteRecords]);
  function changeTemplate(next: TemplateId) {
    const targetRecords = next === "s2" ? s2Records : next === "s31" ? form31Records : sharedRecords;
    setTemplate(next);
    setActiveId(targetRecords[0].id);
    setSelectedIds(new Set(targetRecords.map((record) => record.id)));
    setFileName("");
    setShowIncompleteOnly(false);
    setActiveGroup("identity");
    toast.success(`تم اختيار ${TEMPLATE_LABELS[next]}`, { description: "سيُستخدم هذا القالب عند المعاينة والتصدير." });
  }

  function updateField(key: EditableKey, value: string) {
    const nextValue = IDENTIFIER_FIELDS.has(key) ? normalizeDigits(value).replace(/\D/g, "") : value;
    setRecords((current) =>
      current.map((record) => (record.id === activeRecord.id ? { ...record, [key]: nextValue } : record)),
    );
  }

  function openRecordEditor(id: string) {
    setActiveId(id);
    setMode("manual");
    requestAnimationFrame(() => {
      const editor = document.getElementById("record-editor");
      editor?.scrollIntoView({ behavior: "smooth", block: "start" });
      editor?.querySelector<HTMLInputElement>(".field-group-visible input")?.focus({ preventScroll: true });
    });
  }

  function addRecord() {
    const next = makeEmptyRecord();
    setRecords((current) => [...current, next]);
    setSelectedIds((current) => new Set(current).add(next.id));
    setActiveGroup(availableGroups[0]?.id ?? "identity");
    openRecordEditor(next.id);
    toast.success("أضيف سجل جديد", { description: "يمكنك بدء تعبئة بيانات المؤمن عليه الآن." });
  }

  function removeRecord(id: string) {
    if (records.length === 1) {
      toast.error("لا يمكن حذف السجل الوحيد", { description: "أضف سجلًا آخر قبل الحذف." });
      return;
    }
    const next = records.filter((record) => record.id !== id);
    setRecords(next);
    setSelectedIds((current) => { const updated = new Set(current); updated.delete(id); return updated; });
    if (id === activeId) setActiveId(next[0].id);
    toast.success("تم حذف السجل");
  }

  const [declarations, setDeclarations] = useState<Declaration[]>([]);
  const [standaloneDeclarations, setStandaloneDeclarations] = useState(false);

  async function handleExcel(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error("حجم ملف Excel يجب ألا يتجاوز ١٥ ميجابايت.");
      const maxDataRows = 10000;
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true, sheetRows: maxDataRows + 2 });
      for (const sheet of Object.values(workbook.Sheets)) {
        const address = sheet["!fullref"] ?? sheet["!ref"];
        if (!address) continue;
        const range = XLSX.utils.decode_range(address);
        if (range.e.r - range.s.r > maxDataRows) {
          throw new Error("قسّم الملف إلى دفعات لا تتجاوز ١٠٬٠٠٠ صف بيانات في كل ورقة.");
        }
      }
      const nextDeclarations = template === "s2" ? readDeclarations(workbook) : [];
      // نموذج 31 يقرأ من ورقته الواحدة (ويقبل أسماء الأوراق الأقدم للتوافق)،
      // وباقي النماذج تقرأ من ورقة المؤمن عليهم. وإن كانت الورقة المفضّلة فارغة
      // نجرّب الورقة الأخرى قبل إعلان الفشل.
      const sheetCandidates = template === "s31"
        ? [FORM31_SHEET_NAME, ...FORM31_LEGACY_SHEET_NAMES, "بيانات المؤمن عليهم"]
        : ["بيانات المؤمن عليهم", FORM31_SHEET_NAME, ...FORM31_LEGACY_SHEET_NAMES];
      let rows: Array<Record<string, unknown>> = [];
      let foundSheet = false;
      for (const name of sheetCandidates) {
        const sheet = workbook.Sheets[name];
        if (!sheet) continue;
        const candidateRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
        rows = candidateRows;
        foundSheet = true;
        if (candidateRows.length) break;
      }
      if (!foundSheet && !nextDeclarations.length) {
        const fallback = workbook.Sheets[workbook.SheetNames.at(-1)!];
        rows = fallback ? XLSX.utils.sheet_to_json<Record<string, unknown>>(fallback, { defval: "" }) : [];
      }
      const sharedSheet = workbook.Sheets["البيانات الثابتة"] ?? workbook.Sheets["بيانات المنشأة والمفوض"];
      const sharedRow = sharedSheet ? XLSX.utils.sheet_to_json<Record<string, unknown>>(sharedSheet, { defval: "" })[0] : undefined;
      const sharedRecord = sharedRow ? mapExcelRow(sharedRow) : undefined;
      // في ورقة نموذج 31 الواحدة قد تُكتب البيانات المشتركة في أول صف فقط،
      // لذلك نورّثها لكل صف تالٍ تركها فارغة.
      let lastForm31Record: PersonRecord | undefined;
      const imported = rows.flatMap((row) => {
        const record = mapExcelRow(row);
        const personKeys = EXCEL_HEADERS.map(({ key }) => key).filter((key): key is EditableKey => key !== "id");
        const hasPersonData = personKeys.some((key) =>
          !SHARED_EXCEL_FIELDS.has(key) && record[key].trim(),
        );
        if (!hasPersonData) return [];
        if (template === "s31") {
          carryForwardShared(record, lastForm31Record);
          lastForm31Record = record;
        } else if (sharedRecord) {
          for (const key of Array.from(SHARED_EXCEL_FIELDS)) if (!record[key] && sharedRecord[key]) record[key] = sharedRecord[key];
        }
        return [record];
      });
      if (!imported.length && template === "s2" && nextDeclarations.length) {
        setFileName(file.name);
        setDeclarations(nextDeclarations);
        setStandaloneDeclarations(true);
        const empty = makeEmptyRecord();
        setRecords([empty]);
        setActiveId(empty.id);
        setSelectedIds(new Set());
        setShowIncompleteOnly(false);
        setMode("bulk");
        toast.success(`تم استيراد ${nextDeclarations.length} إقرار صاحب عمل`, { description: "يمكنك تحميل الإقرار من الزر المستقل دون إدخال بيانات عاملين أو س٢." });
        return;
      }
      if (!imported.length) {
        toast.error("لم نجد صفوفًا قابلة للاستيراد", { description: "تأكد من أن الصف الأول يحتوي على أسماء الأعمدة." });
        return;
      }
      if (template === "s2") {
        validateDeclarationEstablishments(nextDeclarations, imported);
        setDeclarations(nextDeclarations);
        setStandaloneDeclarations(false);
      }
      setFileName(file.name);
      setRecords(imported);
      setSelectedIds(new Set(imported.map((record) => record.id)));
      const firstIncomplete = imported.find((record) => validateRecord(record, template).length > 0);
      setActiveId((isDedicatedRecords && firstIncomplete ? firstIncomplete : imported[0]).id);
      setShowIncompleteOnly(isDedicatedRecords && Boolean(firstIncomplete));
      setMode("bulk");
      const invalidCount = imported.filter((record) => validateRecord(record, template).length > 0).length;
      toast.success(`تم استيراد ${imported.length} سجل`, { description: invalidCount ? `${invalidCount} سجل يحتاج مراجعة قبل التصدير.` : "كل السجلات جاهزة للتصدير." });
    } catch (error) {
      toast.error("تعذر قراءة ملف Excel", { description: error instanceof Error ? error.message : "استخدم ملف .xlsx أو .xls سليمًا." });
    } finally {
      setIsProcessing(false);
      event.target.value = "";
    }
  }

  async function downloadDeclarations() {
    if (!declarations.length) {
      toast.error("بيانات الإقرار غير موجودة", { description: "نزّل قالب Excel الجديد، واملأ ورقة إقرار صاحب العمل بسطر واحد لكل منشأة، ثم ارفع الملف." });
      return;
    }
    setIsProcessing(true);
    try {
      if (!standaloneDeclarations) validateDeclarationEstablishments(declarations, s2Records);
      const files = await Promise.all(declarations.map(async d => ({name: `إقرار-صاحب-العمل-${d["رقم المنشأة"]}.pdf`, bytes: await createDeclarationPdf(d)})));
      if (files.length === 1) downloadBlob(files[0].bytes, files[0].name, "application/pdf");
      else {
        const zip = new JSZip();
        for (const file of files) zip.file(file.name, file.bytes);
        downloadBlob(await zip.generateAsync({type: "uint8array"}), "إقرارات-أصحاب-العمل.zip", "application/zip");
      }
      toast.success(`تم تجهيز ${files.length} إقرار — إقرار واحد لكل منشأة`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "تعذر تجهيز الإقرار"); }
    finally { setIsProcessing(false); }
  }

  async function downloadTemplate() {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}assets/taamin-flexible-template.b64`);
      if (!response.ok) throw new Error("تعذر تحميل القالب");
      const bytes = Uint8Array.from(atob((await response.text()).trim()), (char) => char.charCodeAt(0));
      const workbook = XLSX.read(bytes, { type: "array" });
      addDeclarationSheet(workbook);
      downloadBlob(XLSX.write(workbook, { type: "array", bookType: "xlsx" }), "قالب-التأمينات-مرن.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      toast.success("تم تنزيل القالب المرن — جميع البيانات اختيارية");
    } catch { toast.error("تعذر تنزيل القالب؛ حاول مرة أخرى"); }
  }

  async function downloadForm31Template() {
    try {
      const workbook = await buildForm31Workbook();
      downloadBlob(workbook, "قالب-نموذج-31.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      toast.success("تم تنزيل قالب نموذج 31", {
        description: "ورقة واحدة تضم كل البيانات: اكتب بيانات المكتب ومقدم الطلب والمنشأة في الصف الأول، ثم صفًا لكل إصابة أو إجازة مرضية. البيانات المشتركة تُنسخ تلقائيًا للصفوف التالية.",
      });
    } catch { toast.error("تعذر تنزيل القالب؛ حاول مرة أخرى"); }
  }

  async function downloadSelected() {
    const issues = validateRecord(activeRecord, template);
    if (issues.length) {
      toast.error("السجل يحتاج مراجعة", { description: issues.slice(0, 3).map((issue) => issue.message).join("، ") });
      return;
    }
    if (recordStatus(activeRecord, template) !== "جاهز" && !window.confirm("النموذج غير مكتمل؛ التصدير مسودة للمراجعة وليس إقرارًا باكتمال بيانات التقديم. هل تريد تنزيل المسودة؟")) return;
    setIsProcessing(true);
    try {
      const pdf = await fillPdf(activeRecord, template);
      downloadBlob(pdf, safeFileName(activeRecord, 1, template), "application/pdf");
      toast.success("تم تجهيز النموذج", { description: "الملف جاهز للطباعة أو المراجعة." });
    } catch (error) {
      toast.error("تعذر تجهيز PDF", { description: error instanceof Error ? error.message : "حاول مرة أخرى." });
    } finally {
      setIsProcessing(false);
    }
  }

  function validBatch() {
    return records.filter((record) => selectedIds.has(record.id) && validateRecord(record, template).length === 0);
  }

  function toggleRecordSelection(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    const visibleIds = visibleRecords.map((record) => record.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    setSelectedIds((current) => {
      const next = new Set(current);
      visibleIds.forEach((id) => allSelected ? next.delete(id) : next.add(id));
      return next;
    });
  }

  async function downloadAll() {
    const validRecords = validBatch();
    if(validRecords.some(record => recordStatus(record, template) !== "جاهز") && !window.confirm("الدفعة تشمل نماذج غير مكتملة؛ سيتم تصديرها كمسودات للمراجعة. هل تريد المتابعة؟")) return;
    if (!validRecords.length) {
      toast.error("لا توجد سجلات محددة قابلة للتصدير", { description: "أدخل أي بيانات واختَر السجلات المراد تصديرها. جميع الحقول اختيارية." });
      return;
    }
    setIsProcessing(true);
    try {
      const pdf = await createMergedPdf(validRecords, template);
      downloadBlob(pdf, `نماذج-التأمينات-مجمعة-${new Date().toISOString().slice(0, 10)}.pdf`, "application/pdf");
      const skipped = records.length - validRecords.length;
      toast.success(`تم دمج ${validRecords.length} نموذجًا`, { description: skipped ? `تم استبعاد ${skipped} سجل غير محدد أو به قيمة غير صالحة.` : "كل النماذج مرتبة داخل PDF واحد." });
    } catch (error) {
      toast.error("تعذر تجهيز الدفعة", { description: error instanceof Error ? error.message : "حاول مرة أخرى." });
    } finally {
      setIsProcessing(false);
    }
  }

  async function downloadS2Crm() {
    const completeRecords = sortS2CrmRecords(records.filter(isS2CrmComplete));
    if (!completeRecords.length) {
      toast.error("لا توجد بيانات لتجهيز ملف CRM", {
        description: "أدخل بيانات سجل واحد على الأقل؛ الخانات الفارغة اختيارية.",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const workbook = await createS2CrmWorkbook(completeRecords, assetUrl("s2-crm-parts"));
      const companyName = completeRecords[0].establishmentName.trim() || "المنشأة";
      downloadBlob(workbook, `س2-CRM-${companyName.replace(/[\\/:*?"<>|]/g, "-")}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      const skipped = records.length - completeRecords.length;
      toast.success(`تم تجهيز ملف CRM بعدد ${completeRecords.length} موظف`, {
        description: skipped ? `تم تجاهل ${skipped} سجل غير مكتمل البيانات المطلوبة.` : "تم ترتيب الموظفين من الرقم التأميني الأصغر إلى الأكبر.",
      });
    } catch (error) {
      toast.error("تعذر تجهيز ملف CRM", { description: error instanceof Error ? error.message : "حاول مرة أخرى." });
    } finally {
      setIsProcessing(false);
    }
  }

  async function downloadSeparateZip() {
    const validRecords = validBatch();
    if(validRecords.some(record => recordStatus(record, template) !== "جاهز") && !window.confirm("الدفعة تشمل نماذج غير مكتملة؛ سيتم تصديرها كمسودات للمراجعة. هل تريد المتابعة؟")) return;
    if (!validRecords.length) { toast.error("لا توجد سجلات محددة قابلة للتصدير"); return; }
    setIsProcessing(true);
    try {
      const zip = await createZip(validRecords, template);
      downloadBlob(zip, `نماذج-التأمينات-منفصلة-${new Date().toISOString().slice(0, 10)}.zip`, "application/zip");
      toast.success(`تم تجهيز ${validRecords.length} ملف PDF منفصل`);
    } catch (error) {
      toast.error("تعذر تجهيز الملفات المنفصلة", { description: error instanceof Error ? error.message : "حاول مرة أخرى." });
    } finally { setIsProcessing(false); }
  }

  return (
    <div className="app-shell" dir="rtl">
      <header className="topbar">
        <div className="brand-lockup">
          <button className="mobile-menu" onClick={() => setSidebarOpen((open) => !open)} aria-label="فتح القائمة">
            <Menu size={18} />
          </button>
          <img src={MARK_URL} alt="شعار حازم موسى" width={48} height={48} className="brand-mark hm-tool-logo hm-tool-logo--compact" />
          <div>
            <p className="brand-name">نموذجي</p>
            <p className="brand-caption">تجهيز نماذج التأمينات</p>
          </div>
        </div>
        <div className="workspace-switcher" aria-label="اختيار مساحة العمل">
          <button type="button" className={workspaceView === "builder" ? "workspace-switch workspace-switch-active" : "workspace-switch"} onClick={() => changeWorkspace("builder")}><LayoutDashboard size={15} /> صانع النماذج</button>
          <button type="button" className={workspaceView === "library" ? "workspace-switch workspace-switch-active" : "workspace-switch"} onClick={() => changeWorkspace("library")}><Library size={15} /> مكتبة النماذج</button>
        </div>
        {workspaceView === "builder" && <div className="topbar-template-tabs" aria-label="اختيار نموذج التأمينات">
          {(Object.keys(TEMPLATE_LABELS) as TemplateId[]).map((id) => <button key={id} className={template === id ? "topbar-template-tab topbar-template-tab-active" : "topbar-template-tab"} onClick={() => changeTemplate(id)}><FileText size={14} />{TEMPLATE_LABELS[id]}</button>)}
        </div>}
        <div className="topbar-actions">
          <div className="connection-state"><span className="state-dot" /> يعمل محليًا على جهازك</div>
          <button className="icon-button" aria-label="المساعدة"><CircleHelp size={18} /></button>
          <button className="avatar-button" aria-label="حازم موسى">ح</button>
        </div>
      </header>

      <div className="workspace">
        <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
          <div className="sidebar-inner">
            <div className="sidebar-kicker">مساحة العمل</div>
            <nav className="main-nav" aria-label="التنقل الرئيسي">
              <button type="button" className={workspaceView === "builder" ? "nav-item nav-item-active" : "nav-item"} onClick={() => changeWorkspace("builder")}><LayoutDashboard size={17} /> صانع النماذج <span className="nav-count">{records.length}</span></button>
              <button type="button" className={workspaceView === "library" ? "nav-item nav-item-active" : "nav-item"} onClick={() => changeWorkspace("library")}><Library size={17} /> مكتبة النماذج <span className="nav-count">77</span></button>
            </nav>
            <div className="sidebar-rule" />
            <div className="sidebar-guide" aria-label="دليل الاستخدام السريع">
              <p className="guide-title"><CircleHelp size={15} /> {workspaceView === "builder" ? "شرح سريع" : "استخدام المكتبة"}</p>
              {workspaceView === "builder" ? <ol>
                <li><b>1</b><span>اختر س1 أو س2 أو س6 أو نموذج 31 من أعلى الصفحة.</span></li>
                <li><b>2</b><span>نزّل قالب Excel واملأ البيانات.</span></li>
                <li><b>3</b><span>ارفع الملف وراجع البيانات المدخلة.</span></li>
                <li><b>4</b><span>نزّل ملف PDF الجاهز للطباعة.</span></li>
              </ol> : <ol>
                <li><b>1</b><span>ابحث برقم النموذج أو اسمه.</span></li>
                <li><b>2</b><span>افتح القسم المناسب للخدمة.</span></li>
                <li><b>3</b><span>عاين النموذج قبل استخدامه.</span></li>
                <li><b>4</b><span>حمّل ملف PDF الأصلي.</span></li>
              </ol>}
            </div>
            <div className="sidebar-note sidebar-security">
              <div className="note-seal"><ShieldCheck size={16} /></div><div><p>{workspaceView === "builder" ? "بياناتك تبقى هنا" : "تحميل عند الطلب"}</p><span>{workspaceView === "builder" ? "المعالجة تتم داخل المتصفح ولا نرفع الملفات إلى خادم." : "لا يتم تحميل ملفات PDF إلا بعد اختيار العرض أو التحميل."}</span></div>
            </div>
          </div>
        </aside>

        <main className="main-content">
          {workspaceView === "builder" ? <>
          <section className="page-intro">
            <div className="intro-copy">
              <div className="breadcrumb"><span>لوحة النماذج</span><ArrowLeft size={13} /><strong>{TEMPLATE_LABELS[template]}</strong></div>
              <p className="eyebrow"><span className="eyebrow-line" /> {template === "s6" ? "إخطار انتهاء اشتراك مؤمن عليه" : template === "s2" ? "تحديث بيانات أجور المؤمن عليهم" : template === "s31" ? "طلب صرف تعويض الأجر ومصاريف الانتقال" : "نموذج الاشتراك المؤمن عليه"}</p>
              <h1>من جدول واحد<br /><em>إلى نماذج جاهزة.</em></h1>
              <p className="intro-description">{template === "s31"
                ? "لحالة واحدة: أدخل البيانات يدويًا ونزّل نموذج 31 PDF. لعدة حالات: نزّل قالب Excel واملأ صفًا لكل حالة، وسيُقرأ الشيت ويُعبّأ تلقائيًا، ثم نزّل نموذجًا منفصلًا لكل سجل."
                : "اكتب بيانات شخص واحد أو ارفع ملف Excel كاملًا. راجع كل سجل، ثم احصل على ملفات PDF مرتبة وجاهزة للطباعة."}</p>
              <div className="intro-actions">
                {template === "s31" ? <>
                  <Button variant="outline" className="button-outline workflow-action" onClick={downloadForm31Template}><span className="workflow-action-number">1</span><Download size={16} /> تنزيل قالب Excel (نموذج 31)</Button>
                  <Button variant="outline" className="button-outline workflow-action" onClick={() => fileInputRef.current?.click()} disabled={isProcessing}><span className="workflow-action-number">2</span><CloudUpload size={16} /> رفع ملف Excel</Button>
                  <Button className="button-primary workflow-action" onClick={downloadAll} disabled={isProcessing}><span className="workflow-action-number">3</span>{isProcessing ? <Loader2 className="spin" size={16} /> : <Printer size={16} />} تنزيل PDF مجمّع</Button>
                  <Button variant="outline" className="button-outline workflow-action" onClick={downloadSeparateZip} disabled={isProcessing}><span className="workflow-action-number">4</span><Download size={16} /> ZIP ملفات PDF منفصلة</Button>
                </> : template === "s2" ? <>
                  <Button variant="outline" className="button-outline workflow-action" onClick={downloadTemplate}><span className="workflow-action-number">1</span><Download size={16} /> تنزيل قالب Excel</Button>
                  <Button variant="outline" className="button-outline workflow-action" onClick={() => fileInputRef.current?.click()} disabled={isProcessing}><span className="workflow-action-number">2</span><CloudUpload size={16} /> رفع ملف Excel</Button>
                  <Button className="button-primary workflow-action" onClick={downloadAll} disabled={isProcessing}><span className="workflow-action-number">3</span>{isProcessing ? <Loader2 className="spin" size={16} /> : <Printer size={16} />} تنزيل ملف س2 PDF مجمّع</Button>
                  <Button variant="outline" className="button-outline workflow-action" onClick={downloadS2Crm} disabled={isProcessing}><span className="workflow-action-number">4</span><FileSpreadsheet size={16} /> تجهيز س2 لمنظومة CRM</Button>
                  <div><Button variant="outline" className="button-outline workflow-action" onClick={downloadDeclarations} disabled={isProcessing}><FileText size={16} /> تحميل إقرار صاحب العمل — الخاص بس٢</Button><p>خطاب تسليم بيان تحديث الأجور وإقرار صحة البيانات. ملف PDF منفصل، مرة واحدة لكل منشأة. املأ ورقة «إقرار صاحب العمل» في قالب Excel ثم ارفع الملف. يمكن رفع بيانات الإقرار فقط دون بيانات عاملين. التوقيع والختم يدويًا.</p></div>
                </> : <>
                  <Button className="button-primary" onClick={downloadAll} disabled={isProcessing}>{isProcessing ? <Loader2 className="spin" size={16} /> : <Printer size={16} />} تنزيل PDF مجمّع</Button>
                  <Button variant="outline" className="button-outline" onClick={downloadSeparateZip} disabled={isProcessing}><Download size={16} /> ZIP ملفات منفصلة</Button>
                  <Button variant="outline" className="button-outline" onClick={downloadTemplate}><Download size={16} /> قالب Excel</Button>
                </>}
              </div>
            </div>
            <div className="intro-visual">
              <img className="visual-paper" src={PAPER_URL} alt="" />
              <div className="hero-form-artifact"><img src={template === "s6" ? S6_PREVIEW_URL : template === "s31" ? FORM31_PREVIEW_URL : FORM_URL} alt="" /><span>{TEMPLATE_LABELS[template]}</span></div>
              <div className="visual-overlay"><span>{template === "s6" ? "س6" : template === "s2" ? "س2" : template === "s31" ? "31" : "س1"}</span><b>{template === "s6" ? <>إخطار<br />اشتراك</> : template === "s2" ? <>تحديث<br />أجور</> : template === "s31" ? <>تعويض<br />الأجر</> : <>وثيقة<br />تأمين</>}</b><small>جاهز للطباعة</small></div>
              <div className="visual-ribbon"><FileSpreadsheet size={17} /><span>Excel → PDF</span></div>
              <div className="visual-stamp"><Check size={16} /> جاهز</div>
            </div>
          </section>

          <TutorialVideo />

          <section className="summary-strip" aria-label="ملخص السجلات">
            <span className="summary-spine" aria-hidden="true" />
            <div className="summary-item"><span className="summary-icon amber"><ClipboardList size={17} /></span><div><strong>{records.length}</strong><span>إجمالي السجلات</span></div></div>
            <div className="summary-item"><span className="summary-icon green"><BadgeCheck size={17} /></span><div><strong>{readyCount}</strong><span>مكتمل للمراجعة</span></div></div>
            <div className="summary-item"><span className="summary-icon gray"><MoreHorizontal size={17} /></span><div><strong>{draftCount}</strong><span>يحتاج مراجعة</span></div></div>
            <div className="summary-divider" />
            <div className="summary-hint"><span className="hint-pin" /> آخر تعديل محفوظ في هذه الجلسة</div>
          </section>

          <section className="workbench-section registry-section">
            <div className="section-heading-row">
              <div><p className="section-overline">مسار العمل <span>{template === "s2" || template === "s31" ? "01 / 04" : "01 / 03"}</span></p><h2>{template === "s2" ? "ارفع بيانات س2" : template === "s31" ? "أدخل بيانات نموذج 31" : "أدخل البيانات"}</h2></div>
              <div className="heading-tools"><span className="template-pill"><FileText size={14} /> {TEMPLATE_LABELS[template]} <ChevronDown size={14} /></span><span className="autosave"><span /> حفظ مؤقت أثناء فتح الصفحة</span></div>
            </div>

            {template !== "s2" && <Card className="mode-card registry-card">
              <div className="mode-copy"><div className="mode-icon"><ClipboardList size={18} /></div><div><h3>{template === "s31" ? "حالة واحدة أم عدة حالات؟" : "كيف تريد إدخال البيانات؟"}</h3><p>{template === "s31" ? "لحالة إصابة أو إجازة مرضية واحدة: استخدم الإدخال اليدوي. لعدة حالات: ارفع ملف Excel وسيُعبّأ كل صف تلقائيًا." : "لعدة موظفين: استخدم Excel. لموظف واحد أو تعديل سريع: استخدم الإدخال اليدوي."}</p></div></div>
              <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)} className="mode-tabs">
                <TabsList><TabsTrigger value="manual"><UserRound size={15} /> إدخال يدوي</TabsTrigger><TabsTrigger value="bulk"><UsersRound size={15} /> رفع دفعة Excel</TabsTrigger></TabsList>
              </Tabs>
            </Card>}

            {template === "s2" || mode === "bulk" ? (
              <Card className="upload-card registry-card">
                <div className="upload-art"><img src={RIBBON_URL} alt="" /><div className="upload-art-label"><FileSpreadsheet size={17} /><span>صفوف منظمة<br /><b>إلى ملفات</b></span></div></div>
                <div className="upload-copy"><div className="upload-title-row"><div><h3>ارفع ملف البيانات</h3><p>{template === "s31" ? "نقرأ بيانات المنشأة والمفوض ومقدم الطلب مرة واحدة، ثم ننشئ نموذج 31 لكل صف في ورقة «نموذج 31»." : "نقرأ بيانات المنشأة والمفوّض مرة واحدة، ثم ننشئ نموذجًا لكل صف في شيت المؤمن عليهم."}</p></div><span className="supported-formats">.XLSX / .XLS</span></div>
                  <div className="upload-actions"><Button className="button-primary" onClick={() => fileInputRef.current?.click()} disabled={isProcessing}>{isProcessing ? <Loader2 className="spin" size={16} /> : <CloudUpload size={16} />} اختر ملف Excel</Button><button className="text-link" onClick={template === "s31" ? downloadForm31Template : downloadTemplate}>نزّل قالب الأعمدة <ArrowLeft size={14} /></button></div>
                  {fileName && <div className="uploaded-file"><FileSpreadsheet size={16} /><span>{fileName}</span><Check size={15} /></div>}
                  <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleExcel} aria-label="رفع ملف Excel" className="file-input-accessible" />
                </div>
              </Card>
            ) : (
              <div className="manual-callout"><span className="callout-number">A</span><div><strong>ابدأ بسجل واحد</strong><p>اكتب الحقول الأساسية، وستظهر المعاينة الورقية على اليسار لحظة بلحظة.</p></div><ArrowLeft size={16} /></div>
            )}

            <div className="records-toolbar">
              <div className="records-title"><UsersRound size={17} /><strong>سجل البيانات</strong><span>{records.length} صف</span></div>
              <div className="records-actions"><div className="search-wrap"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث بالاسم أو الرقم..." /></div>{isDedicatedRecords && <Button variant="outline" className="add-button" onClick={() => { const next = !showIncompleteOnly; setShowIncompleteOnly(next); if (next && incompleteRecords[0]) setActiveId(incompleteRecords[0].id); }}><ClipboardList size={15} /> {showIncompleteOnly ? "عرض كل الموظفين" : `بيانات ناقصة (${incompleteRecords.length})`}</Button>}<Button variant="outline" className="add-button" onClick={addRecord}><Plus size={15} /> إضافة سجل</Button></div>
            </div>

            <div className="records-table-wrap registry-table">
              <table className="records-table">
                <thead><tr><th className="check-cell"><input type="checkbox" checked={visibleRecords.length > 0 && visibleRecords.every((record) => selectedIds.has(record.id))} onChange={toggleAllVisible} aria-label="تحديد الكل" /></th><th>المؤمن عليه</th><th>الرقم القومي</th><th>{template === "s31" ? "تاريخ الإصابة" : "اسم المنشأة"}</th><th>اكتمال البيانات</th><th>الحالة</th><th /></tr></thead>
                <tbody>
                  {visibleRecords.map((record, index) => {
                    const status = recordStatus(record, template);
                    const isActive = record.id === activeId;
                    return <tr key={record.id} className={isActive ? "record-row-active" : ""} onClick={() => setActiveId(record.id)}>
                      <td className="check-cell"><input type="checkbox" checked={selectedIds.has(record.id)} onChange={() => toggleRecordSelection(record.id)} onClick={(event) => event.stopPropagation()} aria-label={`تحديد ${record.insuredName || `السجل ${index + 1}`}`} /></td>
                      <td className="mobile-person-cell"><div className="person-cell"><span className="person-avatar">{initials(record.insuredName)}</span><div><strong>{record.insuredName || "سجل جديد"}</strong><small>{record.insuranceNumber || "لم يُدخل الرقم التأميني"}</small><button type="button" className="record-edit-button" onClick={(event) => { event.stopPropagation(); openRecordEditor(record.id); }}>إدخال / تعديل البيانات</button></div></div></td>
                      <td className="mono-cell" data-label="الرقم القومي">{record.nationalId || "—"}</td><td data-label={template === "s31" ? "تاريخ الإصابة" : "اسم المنشأة"}>{template === "s31" ? (record.injuryDate ? record.injuryDate.split("-").reverse().join("/") : "—") : record.establishmentName || "—"}</td>
                      <td data-label="اكتمال البيانات"><div className="progress-cell"><div className="progress-track"><span style={{ width: `${Math.min(100, Math.round((filledCount(record) / relevantFieldCount(template)) * 100))}%` }} /></div><small>{Math.min(filledCount(record), relevantFieldCount(template))} / {relevantFieldCount(template)}</small></div></td>
                      <td data-label="الحالة"><span className={`status-badge ${statusClass(status)}`}><span />{status}</span></td>
                      <td className="mobile-delete-cell"><button className="row-menu" onClick={(event) => { event.stopPropagation(); removeRecord(record.id); }} aria-label="حذف السجل"><Trash2 size={15} /></button></td>
                    </tr>;
                  })}
                  {!visibleRecords.length && <tr><td colSpan={7} className="empty-table">لا توجد نتائج بهذا البحث.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {template === "s2" && <div className="manual-stage-banner"><span className="callout-number">5</span><div><strong>الإضافة والتعديل اليدوي في النهاية</strong><p>بعد استيراد Excel راجع السجلات بالأسفل، وعدّل الناقص أو اضغط «إضافة سجل» لإدخال موظف جديد.</p></div><UserRound size={18} /></div>}

          <section className="editor-layout">
            <div className="editor-panel" id="record-editor">
              <div className="editor-header"><div><p className="section-overline">السجل المحدد</p><h2>{activeRecord.insuredName || "سجل جديد"}</h2></div><Badge className={`status-badge ${statusClass(recordStatus(activeRecord, template))}`}><span />{recordStatus(activeRecord, template)}</Badge></div>
              <div className="group-tabs" role="tablist" aria-label="أقسام النموذج">
                {availableGroups.map((group) => { const Icon = group.icon; return <button key={group.id} className={activeGroup === group.id ? "group-tab-active" : ""} onClick={() => setActiveGroup(group.id)}><span className="group-tab-number">{group.number}</span><Icon size={16} /><span>{group.title}</span></button>; })}
              </div>
              <div className="field-groups">
                {availableGroups.map((group) => {
                  const Icon = group.icon;
                  const visible = activeGroup === group.id;
                  return <div key={group.id} className={`field-group ${visible ? "field-group-visible" : ""}`}>
                    <div className="field-group-heading"><span className="field-group-icon"><Icon size={17} /></span><div><h3>{group.title}</h3><p>{group.note}</p></div></div>
                    <div className="fields-grid">
                      {group.fields.map((field) => { const issue = issueByField.get(field.key); const isIdentifier = IDENTIFIER_FIELDS.has(field.key); const options = SELECT_OPTIONS[field.key]; const isOptional = true; return <div className={`field-shell ${field.wide ? "field-wide" : ""}`} key={field.key}><Label htmlFor={field.key}>{field.label}{isOptional && <span className="optional-label">اختياري</span>}</Label>{options ? <><Input id={field.key} list={`${field.key}-options`} value={activeRecord[field.key]} onChange={(event) => updateField(field.key, event.target.value)} placeholder="اختياري — اختر أو اكتب" /><datalist id={`${field.key}-options`}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</datalist></> : field.type === "date" ? <DateFieldInput id={field.key} value={activeRecord[field.key]} onChange={(value) => updateField(field.key, value)} placeholder="يوم/شهر/سنة" invalid={Boolean(issue)} /> : <Input id={field.key} type={isIdentifier ? "text" : field.type || "text"} inputMode={isIdentifier ? "numeric" : undefined} value={activeRecord[field.key]} onChange={(event) => updateField(field.key, event.target.value)} placeholder={field.placeholder} dir={field.key === "email" || isIdentifier || field.type === "number" ? "ltr" : "rtl"} aria-invalid={Boolean(issue)} />}{issue && <span className="field-error">{issue}</span>}</div>; })}
                    </div>
                  </div>;
                })}
              </div>
              <div className="editor-footer"><span><ShieldCheck size={15} /> التعديلات مؤقتة؛ نزّل المخرجات قبل إعادة التحميل أو إغلاق الصفحة</span><div><Button variant="outline" className="button-outline" onClick={() => setRecords((current) => current.map((record) => record.id === activeId ? { ...makeEmptyRecord(), id: record.id } : record))}>مسح الحقول</Button>{template !== "s2" && <Button className="button-primary" onClick={downloadSelected} disabled={isProcessing}>{isProcessing ? <Loader2 className="spin" size={16} /> : <ArrowDownToLine size={16} />} تنزيل PDF</Button>}</div></div>
            </div>

            <aside className="preview-panel">
              <div className="preview-header"><div><p className="section-overline">المعاينة الحية</p><h2>صفحة النموذج</h2></div><span className="preview-page">1 / {isDedicatedRecords ? "1" : "2"}</span></div>
              <div className="preview-frame"><div className="preview-paper preview-pdf-paper">{previewImage ? <img className="preview-rendered-image" src={previewImage} alt={`معاينة ${TEMPLATE_LABELS[template]} بالبيانات الحالية`} /> : <div className="preview-loading">{previewState === "error" ? "تعذر إنشاء المعاينة" : "جاري تجهيز النموذج..."}</div>}</div><div className="preview-control"><button aria-label="تصغير المعاينة"><ChevronDown size={14} /></button><span>100%</span><button aria-label="تكبير المعاينة"><Plus size={14} /></button></div></div>
              <div className="preview-note"><div className="note-seal small"><Check size={14} /></div><div><strong>معاينة القالب الأصلي</strong><p>تُعرض الصفحة الأولى من PDF الفعلي بالبيانات الحالية، ويمكن تنزيل الملف كاملًا من الزر أدناه.</p></div></div>
              {template !== "s2" && <Button className="full-preview-button" variant="outline" onClick={downloadSelected}><Printer size={15} /> معاينة / تنزيل الصفحة</Button>}
            </aside>
          </section>

          </> : <Suspense fallback={<div className="library-loading"><Loader2 className="spin" size={24} /><span>جاري فتح مكتبة النماذج...</span></div>}><FormsLibrary /></Suspense>}
          <footer className="app-footer"><span>نموذجي © 2026</span><span>{workspaceView === "builder" ? `${TEMPLATE_LABELS[template]} · تجهيز نماذج التأمينات` : "مكتبة نماذج التأمينات الاجتماعية"}</span><span>تصميم وتطوير حازم موسى</span></footer>
        </main>
      </div>
    </div>
  );
}


