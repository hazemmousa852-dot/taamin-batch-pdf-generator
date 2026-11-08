import { useMemo, useState } from "react";
import {
  BookOpenText,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  insuranceFormCategories,
  insuranceFormsCount,
  type InsuranceForm,
} from "@/data/insuranceForms";

const normalizeArabic = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLocaleLowerCase("ar-EG");

const formNumber = (fileName: string) =>
  fileName.match(/^(\d+)_/)?.[1] ?? "PDF";
const previewUrl = (id: string) =>
  `https://drive.google.com/file/d/${id}/preview`;
const driveUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const downloadUrl = (id: string) =>
  `https://drive.google.com/uc?export=download&id=${id}`;

export default function FormsLibrary() {
  const [query, setQuery] = useState("");
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () =>
      new Set(insuranceFormCategories[0] ? [insuranceFormCategories[0].id] : [])
  );
  const [selectedForm, setSelectedForm] = useState<InsuranceForm | null>(null);

  const normalizedQuery = normalizeArabic(query.trim());
  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return insuranceFormCategories;
    return insuranceFormCategories
      .map(category => ({
        ...category,
        forms: category.forms.filter(form =>
          normalizeArabic(
            `${form.fileName} ${form.name} ${category.title} ${category.description}`
          ).includes(normalizedQuery)
        ),
      }))
      .filter(category => category.forms.length > 0);
  }, [normalizedQuery]);

  const resultCount = filteredCategories.reduce(
    (total, category) => total + category.forms.length,
    0
  );

  const toggleCategory = (id: string) => {
    setOpenCategories(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="forms-library" aria-labelledby="formsLibraryTitle">
      <section className="library-hero">
        <div className="library-hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" /> مكتبة عملية للعرض والتحميل
          </p>
          <h1 id="formsLibraryTitle">
            كل نماذج التأمينات
            <br />
            <em>في مكان واحد.</em>
          </h1>
          <p className="library-description">
            تصفّح نماذج التأمينات الاجتماعية الرسمية مرتبة حسب نوع الخدمة. يمكنك
            معاينة أي نموذج قبل استخدامه، أو تحميل نسخة PDF مباشرة إلى جهازك.
          </p>
          <div className="library-stats" aria-label="ملخص مكتبة النماذج">
            <span>
              <strong>{insuranceFormsCount}</strong> نموذج PDF
            </span>
            <span>
              <strong>{insuranceFormCategories.length}</strong> قسمًا متخصصًا
            </span>
            <span>
              <ShieldCheck size={15} /> الملفات الأصلية من Google Drive
            </span>
          </div>
        </div>
        <div className="library-hero-art" aria-hidden="true">
          <span className="library-folder-back" />
          <div className="library-folder-front">
            <FolderOpen size={46} />
            <b>{insuranceFormsCount}</b>
            <small>نموذج رسمي</small>
          </div>
          <div className="library-paper library-paper-one">
            <FileText size={24} />
            <span>PDF</span>
          </div>
          <div className="library-paper library-paper-two">
            <BookOpenText size={24} />
            <span>عرض</span>
          </div>
        </div>
      </section>

      <section className="library-browser" aria-label="تصفح نماذج التأمينات">
        <div className="library-toolbar">
          <div>
            <p className="section-overline">دليل النماذج</p>
            <h2>اختر القسم أو ابحث عن النموذج</h2>
          </div>
          <label className="library-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">ابحث في النماذج</span>
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="ابحث برقم النموذج أو اسمه..."
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
              >
                مسح
              </button>
            )}
          </label>
        </div>

        <div className="library-result-line" role="status" aria-live="polite">
          {normalizedQuery
            ? `${resultCount} نتيجة مطابقة للبحث`
            : "الأقسام مرتبة وفق دليل خدمات التأمينات الاجتماعية"}
        </div>

        <div className="library-folders">
          {filteredCategories.map(category => {
            const isOpen =
              Boolean(normalizedQuery) || openCategories.has(category.id);
            const panelId = `forms-category-${category.id}`;
            return (
              <section
                className={`library-folder ${isOpen ? "library-folder-open" : ""}`}
                key={category.id}
              >
                <button
                  type="button"
                  className="library-folder-heading"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleCategory(category.id)}
                >
                  <span className="library-folder-icon">
                    <FolderOpen size={21} />
                  </span>
                  <span className="library-folder-copy">
                    <strong>
                      <b>{String(category.order).padStart(2, "0")}</b>
                      {category.title}
                    </strong>
                    <small>{category.description}</small>
                  </span>
                  <span className="library-folder-count">
                    {category.forms.length} نموذج
                  </span>
                  <ChevronDown
                    className="library-folder-chevron"
                    size={19}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="library-form-list" id={panelId}>
                    {category.forms.map(form => (
                      <article className="library-form-row" key={form.id}>
                        <span className="library-form-number">
                          {formNumber(form.fileName)}
                        </span>
                        <span className="library-form-icon">
                          <FileText size={19} />
                        </span>
                        <div className="library-form-copy">
                          <h3>{form.name}</h3>
                          <p>ملف PDF جاهز للمعاينة أو التحميل</p>
                        </div>
                        <div className="library-form-actions">
                          <Button
                            type="button"
                            variant="outline"
                            className="button-outline"
                            onClick={() => setSelectedForm(form)}
                          >
                            <Eye size={15} /> عرض
                          </Button>
                          <a
                            className="library-download"
                            href={downloadUrl(form.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Download size={15} /> تحميل PDF
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {!filteredCategories.length && (
          <div className="library-empty">
            <Search size={28} />
            <h3>لا توجد نتائج بهذا البحث</h3>
            <p>جرّب رقم نموذج أو كلمة أقصر مثل «معاش» أو «إصابة».</p>
            <Button
              type="button"
              variant="outline"
              className="button-outline"
              onClick={() => setQuery("")}
            >
              عرض كل النماذج
            </Button>
          </div>
        )}

        <div className="library-drive-note">
          <ShieldCheck size={19} />
          <div>
            <strong>المكتبة لا تُبطئ الأداة</strong>
            <p>
              لا يتم تحميل أي PDF عند فتح الصفحة؛ نتصل بـGoogle Drive فقط عندما
              تختار العرض أو التحميل.
            </p>
          </div>
        </div>
      </section>

      <Dialog
        open={Boolean(selectedForm)}
        onOpenChange={open => !open && setSelectedForm(null)}
      >
        <DialogContent className="library-preview-dialog" dir="rtl">
          <DialogHeader className="library-preview-header">
            <DialogTitle>{selectedForm?.name}</DialogTitle>
            <DialogDescription>
              معاينة مباشرة للملف الأصلي على Google Drive.
            </DialogDescription>
          </DialogHeader>
          {selectedForm && (
            <iframe
              className="library-preview-frame"
              src={previewUrl(selectedForm.id)}
              title={`معاينة ${selectedForm.name}`}
              loading="lazy"
              allow="autoplay"
            />
          )}
          <DialogFooter className="library-preview-actions">
            {selectedForm && (
              <>
                <a
                  className="library-download"
                  href={downloadUrl(selectedForm.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download size={15} /> تحميل PDF
                </a>
                <a
                  className="library-drive-link"
                  href={driveUrl(selectedForm.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} /> فتح في Google Drive
                </a>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

