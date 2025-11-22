const { useState, useMemo, useEffect, useRef } = React;

// localStorage keys
const TASKS_STORAGE_KEY = "gantt-tasks-v1";
const CATEGORIES_STORAGE_KEY = "gantt-categories-v1";
const LANG_STORAGE_KEY = "gantt-lang-v1";
const THEME_STORAGE_KEY = "gantt-theme-v1";
const LAST_OPENED_KEY = "gantt-last-opened";

// Demo tasks
const initialTasksSeed = [
  {
    id: "t1",
    name: "Analýza požiadaviek",
    startDate: "2025-03-25",
    endDate: "2025-04-05",
    color: "#3b82f6",
    order: 0,
    progress: 40,
    tags: ["analýza", "backend"],
    categoryId: "cat-dev",
  },
  {
    id: "t2",
    name: "Vývoj prototypu",
    startDate: "2025-04-03",
    endDate: "2025-04-15",
    color: "#22c55e",
    order: 1,
    progress: 20,
    tags: ["frontend"],
    categoryId: "cat-dev",
  },
  {
    id: "t3",
    name: "Testovanie",
    startDate: "2025-04-10",
    endDate: "2025-04-25",
    color: "#f97316",
    order: 2,
    progress: 0,
    tags: ["testovanie"],
    categoryId: "cat-test",
  },
];

const initialCategoriesSeed = [
  { id: "cat-dev", name: "Vývoj", color: "#3b82f6" },
  { id: "cat-test", name: "Testovanie", color: "#f97316" },
  { id: "cat-doc", name: "Dokumentácia", color: "#22c55e" },
];


const translations = {
  sk: {
    title: "Gantt pre plánovanie projektu",
    todayPrefix: "Dnes:",
    projectStartLabel: "Začiatok projektu",
    projectEndLabel: "Koniec projektu",
    zoomLabel: "Mierka",
    zoomDay: "Deň",
    zoomWeek: "Týždeň",
    zoomMonth: "Mesiac",
    zoomQuarter: "Štvrťrok",
    tagFilterLabel: "Filter tagov",
    tagFilterAll: "Všetky úlohy",
    searchLabel: "Vyhľadávanie",
    searchPlaceholder: "Hľadať v názvoch a tagoch",
    exportImportLabel: "Export / Import",
    exportButton: "Export JSON",
    importButton: "Import JSON",
    printLabel: "Tlač",
    printWithDate: "Tlač s dátumom",
    printWithoutDate: "Tlač bez dátumu",
    languageLabel: "Jazyk",
    langSk: "Slovensky",
    langEn: "Anglicky",
    themeLabel: "Téma",
    themeLight: "Svetlý režim",
    themeDark: "Tmavý režim",

    newTaskTitle: "Nová úloha",
    newTaskName: "Názov *",
    newTaskStart: "Začiatok *",
    newTaskEnd: "Koniec *",
    newTaskColor: "Farba",
    newTaskTags: "Tagy",
    newTaskProgress: "Hotovo (%)",
    newTaskAddButton: "Pridať úlohu",
    newTaskNamePlaceholder: "Napr. Príprava prezentácie",
    newTaskTagsPlaceholder: "napr. backend, UI",

    formErrorName: "Názov úlohy je povinný.",
    formErrorDatesRequired: "Dátumy sú povinné.",
    formErrorStartAfterEnd:
      "Začiatok úlohy musí byť menší alebo rovný koncu.",
    rangeInvalid:
      "Začiatočný dátum musí byť menší alebo rovný koncovému.",

    headerTaskColumn:
      "Úloha (pretiahni pre poradie, uprav inline)",

    legendTitle: "Legenda farieb",
    legendHint:
      "Priraď kategórie k farbám – úlohy s tou istou kategóriou budú mať rovnakú farbu.",
    legendNoCategories: "Žiadne kategórie – pridaj novú nižšie.",
    legendNewCategoryPlaceholder: "Nová kategória (napr. dizajn)",
    legendAddButton: "Pridať",
    legendUsageSuffix: "úloh",
    legendDeleteTitle: "Zmazať kategóriu",

    fromLabel: "Od:",
    toLabel: "Do:",
    progressLabel: "Hotovo:",
    tagsLabel: "Tagy:",
    categoryLabel: "Kategória:",
    categoryNoneOption: "Bez kategórie",

    deleteTaskButton: "Zmazať",
    deleteTaskConfirm: "Naozaj chceš zmazať túto úlohu?",
    deleteCategoryConfirm: "Naozaj chceš zmazať túto kategóriu?",

    importError: "Nepodarilo sa načítať JSON súbor.",
    exportError: "Nepodarilo sa exportovať projekt do JSON.",

    dragHandleTitle: "Pretiahni pre zmenu poradia",
  },
  en: {
    title: "Gantt chart for project planning",
    todayPrefix: "Today:",
    projectStartLabel: "Project start",
    projectEndLabel: "Project end",
    zoomLabel: "Scale",
    zoomDay: "Day",
    zoomWeek: "Week",
    zoomMonth: "Month",
    zoomQuarter: "Quarter",
    tagFilterLabel: "Tag filter",
    tagFilterAll: "All tasks",
    searchLabel: "Search",
    searchPlaceholder: "Search in task names and tags",
    exportImportLabel: "Export / Import",
    exportButton: "Export JSON",
    importButton: "Import JSON",
    printLabel: "Print",
    printWithDate: "Print with date",
    printWithoutDate: "Print without date",
    languageLabel: "Language",
    langSk: "Slovak",
    langEn: "English",
    themeLabel: "Theme",
    themeLight: "Light mode",
    themeDark: "Dark mode",

    newTaskTitle: "New task",
    newTaskName: "Name *",
    newTaskStart: "Start *",
    newTaskEnd: "End *",
    newTaskColor: "Color",
    newTaskTags: "Tags",
    newTaskProgress: "Done (%)",
    newTaskAddButton: "Add task",
    newTaskNamePlaceholder: "e.g. Prepare presentation",
    newTaskTagsPlaceholder: "e.g. backend, UI",

    formErrorName: "Task name is required.",
    formErrorDatesRequired: "Dates are required.",
    formErrorStartAfterEnd:
      "Start date must be earlier than or equal to end date.",
    rangeInvalid:
      "Start date must be earlier than or equal to end date.",

    headerTaskColumn:
      "Task (drag to reorder, edit inline)",

    legendTitle: "Color legend",
    legendHint:
      "Assign categories to colors – tasks with the same category will have the same color.",
    legendNoCategories: "No categories – add a new one below.",
    legendNewCategoryPlaceholder: "New category (e.g. design)",
    legendAddButton: "Add",
    legendUsageSuffix: "tasks",
    legendDeleteTitle: "Delete category",

    fromLabel: "From:",
    toLabel: "To:",
    progressLabel: "Done:",
    tagsLabel: "Tags:",
    categoryLabel: "Category:",
    categoryNoneOption: "No category",

    deleteTaskButton: "Delete",
    deleteTaskConfirm: "Do you really want to delete this task?",
    deleteCategoryConfirm:
      "Do you really want to delete this category?",

    importError: "Could not load JSON file.",
    exportError: "Could not export project to JSON.",

    dragHandleTitle: "Drag to change order",
  },
};

function t(lang, key) {
  const pack = translations[lang] || translations.sk;
  return pack[key] ?? translations.sk[key] ?? key;
}

// ---------- helpers ----------

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const LABEL_COLUMN_WIDTH = 260;
const BUCKET_WIDTH = 90;

function parseTagsFromString(str) {
  if (!str) return [];
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatISO(date) {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

function getDateRange(startStr, endStr) {
  if (!startStr || !endStr || startStr > endStr) return [];

  const start = toDate(startStr);
  const end = toDate(endStr);
  const dates = [];

  const current = new Date(start);
  while (current <= end) {
    dates.push(formatISO(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

function shiftDate(dateStr, deltaDays) {
  const d = toDate(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + deltaDays);
  return formatISO(d);
}

function clampTaskToRange(task, rangeStartStr, rangeEndStr) {
  if (!rangeStartStr || !rangeEndStr) return null;

  const taskStart = toDate(task.startDate);
  const taskEnd = toDate(task.endDate);
  const rangeStart = toDate(rangeStartStr);
  const rangeEnd = toDate(rangeEndStr);

  if (taskEnd < rangeStart || taskStart > rangeEnd) {
    return null;
  }

  const clampedStart =
    taskStart < rangeStart ? rangeStartStr : formatISO(taskStart);
  const clampedEnd = taskEnd > rangeEnd ? rangeEndStr : formatISO(taskEnd);

  return { ...task, clampedStart, clampedEnd };
}

function formatTodayString(lang, date) {
  const d = date || new Date();
  const day = pad2(d.getDate());
  const month = pad2(d.getMonth() + 1);
  const year = d.getFullYear();
  const weekday = d.toLocaleDateString(
    lang === "en" ? "en-US" : "sk-SK",
    { weekday: "long" }
  );

  if (lang === "en") {
    return `${weekday}, ${month}/${day}/${year}`;
  }
  return `${weekday}, ${day}.${month}.${year}`;
}

function generateId(prefix = "") {
  return (
    (prefix ? prefix + "-" : "") +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8)
  );
}

function normalizeTasksOrder(tasks) {
  const sorted = [...tasks].sort((a, b) => {
    const oa = typeof a.order === "number" ? a.order : 0;
    const ob = typeof b.order === "number" ? b.order : 0;
    return oa - ob;
  });

  return sorted.map((t, index) => ({
    ...t,
    order: index,
    progress:
      typeof t.progress === "number" && !Number.isNaN(t.progress)
        ? t.progress
        : 0,
    tags: Array.isArray(t.tags) ? t.tags : [],
  }));
}

function clampProgress(value) {
  const num = Number.isNaN(Number(value)) ? 0 : Number(value);
  if (num < 0) return 0;
  if (num > 100) return 100;
  return Math.round(num);
}

// zoom helpers

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon ...
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getTimeBuckets(rangeStartStr, rangeEndStr, zoom) {
  const start = toDate(rangeStartStr);
  const end = toDate(rangeEndStr);
  const buckets = [];

  if (!rangeStartStr || !rangeEndStr || start > end) {
    return buckets;
  }

  if (zoom === "day") {
    const days = getDateRange(rangeStartStr, rangeEndStr);
    return days.map((d) => ({
      id: d,
      label: `${d.slice(8, 10)}.${d.slice(5, 7)}`,
      startDate: d,
      endDate: d,
    }));
  }

  if (zoom === "week") {
    let current = startOfWeek(start);

    while (current <= end) {
      const bucketStart = new Date(current);
      const bucketEnd = new Date(current);
      bucketEnd.setDate(bucketEnd.getDate() + 6);

      if (bucketEnd > end) bucketEnd.setTime(end.getTime());

      const sD = pad2(bucketStart.getDate());
      const sM = pad2(bucketStart.getMonth() + 1);
      const eD = pad2(bucketEnd.getDate());
      const eM = pad2(bucketEnd.getMonth() + 1);

      buckets.push({
        id: "w-" + formatISO(bucketStart),
        label: `${sD}.${sM} – ${eD}.${eM}`,
        startDate: formatISO(bucketStart),
        endDate: formatISO(bucketEnd),
      });

      current.setDate(current.getDate() + 7);
    }
    return buckets;
  }

  if (zoom === "month") {
    let current = new Date(start.getFullYear(), start.getMonth(), 1);

    while (current <= end) {
      const bucketStart = new Date(current);
      const bucketEnd = new Date(
        bucketStart.getFullYear(),
        bucketStart.getMonth() + 1,
        0
      );
      if (bucketEnd > end) bucketEnd.setTime(end.getTime());

      const label = bucketStart.toLocaleString("sk-SK", {
        month: "short",
        year: "numeric",
      });

      buckets.push({
        id: `m-${bucketStart.getFullYear()}-${bucketStart.getMonth() + 1}`,
        label,
        startDate: formatISO(bucketStart),
        endDate: formatISO(bucketEnd),
      });

      current = new Date(
        bucketStart.getFullYear(),
        bucketStart.getMonth() + 1,
        1
      );
    }
    return buckets;
  }

  if (zoom === "quarter") {
    let year = start.getFullYear();
    let quarterIndex = Math.floor(start.getMonth() / 3);
    let current = new Date(year, quarterIndex * 3, 1);

    while (current <= end) {
      const bucketStart = new Date(current);
      const bucketEnd = new Date(
        bucketStart.getFullYear(),
        bucketStart.getMonth() + 3,
        0
      );
      if (bucketEnd > end) bucketEnd.setTime(end.getTime());

      const q = Math.floor(bucketStart.getMonth() / 3) + 1;
      buckets.push({
        id: `q-${bucketStart.getFullYear()}-${q}`,
        label: `Q${q} ${bucketStart.getFullYear()}`,
        startDate: formatISO(bucketStart),
        endDate: formatISO(bucketEnd),
      });

      current = new Date(
        bucketStart.getFullYear(),
        bucketStart.getMonth() + 3,
        1
      );
    }
    return buckets;
  }

  return buckets;
}

function findBucketIndexForDate(buckets, dateStr) {
  if (!dateStr) return -1;
  const d = toDate(dateStr);
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    const bs = toDate(b.startDate);
    const be = toDate(b.endDate);
    if (d >= bs && d <= be) return i;
  }
  return -1;
}

// ---------- Task row ----------

function TaskRow({
  task,
  buckets,
  todayBucketIndex,
  categories,
  lang,
  onDelete,
  onTaskChange,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver,
  isSearchMatch,
}) {
  const barRef = useRef(null);

  const startIndex = findBucketIndexForDate(buckets, task.clampedStart);
  const endIndex = findBucketIndexForDate(buckets, task.clampedEnd);
  const span =
    startIndex >= 0 && endIndex >= startIndex
      ? endIndex - startIndex + 1
      : 1;

  const visibleDays = (() => {
    const s = toDate(task.clampedStart);
    const e = toDate(task.clampedEnd);
    const diff = Math.round((e - s) / MS_PER_DAY);
    return Math.max(1, diff + 1);
  })();

  let rowClassName = "gantt-row";
  if (isDragOver) rowClassName += " gantt-row--drag-over";
  if (isSearchMatch) rowClassName += " gantt-row--search-match";

  const progress = clampProgress(
    typeof task.progress === "number" ? task.progress : 0
  );

  const tagsText = (Array.isArray(task.tags) ? task.tags : []).join(", ");

  const activeCategory =
    categories.find((cat) => cat.id === task.categoryId) || null;
  const barColor = activeCategory?.color || task.color || "#3b82f6";

  function handleStartChange(e) {
    const newStart = e.target.value;
    if (!newStart) return;
    let start = newStart;
    let end = task.endDate || newStart;
    if (end && start > end) {
      end = start;
    }
    onTaskChange(task.id, { startDate: start, endDate: end });
  }

  function handleEndChange(e) {
    const newEnd = e.target.value;
    if (!newEnd) return;
    let end = newEnd;
    let start = task.startDate || newEnd;
    if (start && start > end) {
      start = end;
    }
    onTaskChange(task.id, { startDate: start, endDate: end });
  }

  function handleProgressChange(e) {
    const raw = e.target.value;
    if (raw === "") {
      onTaskChange(task.id, { progress: 0 });
      return;
    }
    const num = parseInt(raw, 10);
    const clamped = clampProgress(Number.isNaN(num) ? 0 : num);
    onTaskChange(task.id, { progress: clamped });
  }

  function handleTagsChange(e) {
    const value = e.target.value;
    const tags = parseTagsFromString(value);
    onTaskChange(task.id, { tags });
  }

  function handleCategoryChange(e) {
    const value = e.target.value;
    const categoryId = value || null;
    onTaskChange(task.id, { categoryId });
  }

  function handleResizeStart(edge, event) {
    event.preventDefault();
    event.stopPropagation();
    if (!barRef.current || visibleDays <= 0) return;

    const startX = event.clientX;
    const rect = barRef.current.getBoundingClientRect();
    const pxPerDay = rect.width / visibleDays || 0;

    const origStart = task.startDate;
    const origEnd = task.endDate;

    function onMove(ev) {
      if (!pxPerDay) return;
      const deltaX = ev.clientX - startX;
      const deltaDays = Math.round(deltaX / pxPerDay);
      if (deltaDays === 0) return;

      if (edge === "start") {
        let newStart = shiftDate(origStart, deltaDays);
        if (newStart > origEnd) {
          newStart = origEnd;
        }
        onTaskChange(task.id, { startDate: newStart });
      } else {
        let newEnd = shiftDate(origEnd, deltaDays);
        if (newEnd < origStart) {
          newEnd = origStart;
        }
        onTaskChange(task.id, { endDate: newEnd });
      }
    }

    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  return (
    <div
      className={rowClassName}
      onDragOver={(e) => onDragOver(e, task.id)}
      onDrop={(e) => onDrop(e, task.id)}
    >
      <div className="gantt-row__label">
        <div className="gantt-row__label-content">
          <div className="gantt-row__label-main">
            <span
              className="gantt-row__drag-handle"
              draggable
              onDragStart={(e) => onDragStart(e, task.id)}
              title={t(lang, "dragHandleTitle")}
            >
              ⋮⋮
            </span>
            <input
              className="gantt-row__input-name"
              type="text"
              value={task.name}
              onChange={(e) =>
                onTaskChange(task.id, { name: e.target.value })
              }
            />
          </div>
          <div className="gantt-row__label-meta">
            <div className="gantt-row__meta-field">
              <span>{t(lang, "fromLabel")}</span>
              <input
                className="gantt-row__meta-input"
                type="date"
                value={task.startDate}
                onChange={handleStartChange}
              />
            </div>
            <div className="gantt-row__meta-field">
              <span>{t(lang, "toLabel")}</span>
              <input
                className="gantt-row__meta-input"
                type="date"
                value={task.endDate}
                onChange={handleEndChange}
              />
            </div>
            <div className="gantt-row__meta-field">
              <span>{t(lang, "progressLabel")}</span>
              <input
                className="gantt-row__meta-input gantt-row__meta-input--progress"
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={handleProgressChange}
              />
              <span>%</span>
            </div>
            <div className="gantt-row__meta-field">
              <span>{t(lang, "tagsLabel")}</span>
              <input
                className="gantt-row__meta-input"
                type="text"
                value={tagsText}
                onChange={handleTagsChange}
                placeholder={t(lang, "newTaskTagsPlaceholder")}
              />
            </div>
            <div className="gantt-row__meta-field">
              <span>{t(lang, "categoryLabel")}</span>
              <select
                className="gantt-row__meta-input"
                value={task.categoryId || ""}
                onChange={handleCategoryChange}
              >
                <option value="">
                  {t(lang, "categoryNoneOption")}
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name || "–"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="gantt-button gantt-button--danger"
          onClick={() => onDelete(task.id)}
        >
          {t(lang, "deleteTaskButton")}
        </button>
      </div>

      <div
        className="gantt-row__timeline"
        style={{ "--gantt-columns": buckets.length }}
      >
        {todayBucketIndex >= 0 && (
          <div
            className="gantt-row__today-marker"
            style={{
              gridColumnStart: todayBucketIndex + 1,
              gridColumnEnd: todayBucketIndex + 2,
            }}
          ></div>
        )}

        {span > 0 && startIndex >= 0 && (
          <div
            className="gantt-row__bar"
            ref={barRef}
            style={{
              gridColumnStart: startIndex + 1,
              gridColumnEnd: startIndex + 1 + span,
            }}
          >
            <div
              className="gantt-row__bar-inner"
              style={{
                width: `${progress}%`,
                backgroundColor: barColor,
              }}
            ></div>
            <div
              className="gantt-row__bar-handle gantt-row__bar-handle--left"
              onMouseDown={(e) => handleResizeStart("start", e)}
            ></div>
            <div
              className="gantt-row__bar-handle gantt-row__bar-handle--right"
              onMouseDown={(e) => handleResizeStart("end", e)}
            ></div>
          </div>
        )}
      </div>
    </div>
  );
}


function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || "sk";
    } catch (e) {
      return "sk";
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch (e) {
      return "light";
    }
  });

  const [projectStart, setProjectStart] = useState("2025-04-01");
  const [projectEnd, setProjectEnd] = useState("2025-04-30");
  const [zoom, setZoom] = useState("day");

  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return normalizeTasksOrder(parsed);
        }
      }
    } catch (e) {}
    return normalizeTasksOrder(initialTasksSeed);
  });

  const [categories, setCategories] = useState(() => {
    try {
      const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {}
    return initialCategoriesSeed;
  });

  const [newName, setNewName] = useState("");
  const [newStart, setNewStart] = useState("2025-04-05");
  const [newEnd, setNewEnd] = useState("2025-04-10");
  const [newColor, setNewColor] = useState("#0ea5e9");
  const [newProgress, setNewProgress] = useState("0");
  const [newTags, setNewTags] = useState("");
  const [formError, setFormError] = useState("");

  const [today] = useState(() => new Date());
  const [todayISO] = useState(() => formatISO(new Date()));

  const [draggingId, setDraggingId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const [selectedTagFilter, setSelectedTagFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [importError, setImportError] = useState("");

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#6366f1");

  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (e) {}
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {}

    const body = document.body;
    if (theme === "dark") {
      body.classList.add("theme-dark");
    } else {
      body.classList.remove("theme-dark");
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LAST_OPENED_KEY, new Date().toISOString());
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {}
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(
        CATEGORIES_STORAGE_KEY,
        JSON.stringify(categories)
      );
    } catch (e) {}
  }, [categories]);

  const isRangeValid =
    projectStart && projectEnd && projectStart <= projectEnd;

  const buckets = useMemo(
    () =>
      isRangeValid
        ? getTimeBuckets(projectStart, projectEnd, zoom)
        : [],
    [projectStart, projectEnd, zoom, isRangeValid]
  );

  const visibleTasks = useMemo(() => {
    if (!isRangeValid) return [];
    const ordered = [...tasks].sort((a, b) => a.order - b.order);
    return ordered
      .map((task) => clampTaskToRange(task, projectStart, projectEnd))
      .filter(Boolean);
  }, [tasks, projectStart, projectEnd, isRangeValid]);

  const todayBucketIndex = useMemo(() => {
    if (!isRangeValid) return -1;
    if (!todayISO) return -1;
    if (todayISO < projectStart || todayISO > projectEnd) return -1;
    return findBucketIndexForDate(buckets, todayISO);
  }, [buckets, todayISO, projectStart, projectEnd, isRangeValid]);

  const allTags = useMemo(() => {
    const set = new Set();
    tasks.forEach((task) => {
      (task.tags || []).forEach((tag) => {
        const t = String(tag).trim();
        if (t) set.add(t);
      });
    });
    return Array.from(set).sort((a, b) =>
      a.localeCompare(b, "sk", { sensitivity: "base" })
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (!selectedTagFilter) return visibleTasks;
    return visibleTasks.filter(
      (task) =>
        Array.isArray(task.tags) && task.tags.includes(selectedTagFilter)
    );
  }, [visibleTasks, selectedTagFilter]);

  const searchQueryNormalized = searchQuery.trim().toLowerCase();

  const gridWidthPx =
    LABEL_COLUMN_WIDTH + BUCKET_WIDTH * (buckets.length || 1);

  const categoryUsage = useMemo(() => {
    const counts = {};
    tasks.forEach((t) => {
      if (t.categoryId) {
        counts[t.categoryId] = (counts[t.categoryId] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);


  function handleAddTask(event) {
    event.preventDefault();
    setFormError("");

    if (!newName.trim()) {
      setFormError(t(lang, "formErrorName"));
      return;
    }
    if (!newStart || !newEnd) {
      setFormError(t(lang, "formErrorDatesRequired"));
      return;
    }
    if (newStart > newEnd) {
      setFormError(t(lang, "formErrorStartAfterEnd"));
      return;
    }

    const maxOrder =
      tasks.length === 0
        ? -1
        : Math.max(
            ...tasks.map((t) =>
              typeof t.order === "number" ? t.order : 0
            )
          );

    const parsedProgress = parseInt(newProgress, 10);
    const progress = clampProgress(
      Number.isNaN(parsedProgress) ? 0 : parsedProgress
    );

    const tags = parseTagsFromString(newTags);

    const newTask = {
      id: generateId("t"),
      name: newName.trim(),
      startDate: newStart,
      endDate: newEnd,
      color: newColor || "#3b82f6",
      order: maxOrder + 1,
      progress,
      tags,
      categoryId: null,
    };

    setTasks((prev) => [...prev, newTask]);

    setNewName("");
    setNewProgress("0");
    setNewTags("");
  }

  function handleDeleteTask(id) {
    if (!window.confirm(t(lang, "deleteTaskConfirm"))) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function handleTaskChange(taskId, changes) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...changes } : t))
    );
  }

  function handleRowDragStart(event, taskId) {
    setDraggingId(taskId);
    setDragOverId(null);
    try {
      event.dataTransfer.effectAllowed = "move";
    } catch (e) {}
  }

  function handleRowDragOver(event, overTaskId) {
    event.preventDefault();
    if (draggingId == null || draggingId === overTaskId) return;
    setDragOverId(overTaskId);
  }

  function handleRowDrop(event, dropTargetId) {
    event.preventDefault();
    if (draggingId == null || draggingId === dropTargetId) {
      setDragOverId(null);
      setDraggingId(null);
      return;
    }

    setTasks((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order);
      const fromIndex = ordered.findIndex((t) => t.id === draggingId);
      const toIndex = ordered.findIndex((t) => t.id === dropTargetId);
      if (fromIndex === -1 || toIndex === -1) return prev;

      const [moved] = ordered.splice(fromIndex, 1);
      ordered.splice(toIndex, 0, moved);

      return ordered.map((t, index) => ({ ...t, order: index }));
    });

    setDragOverId(null);
    setDraggingId(null);
  }

  function handleExportJSON() {
    const data = {
      version: 3,
      lang,
      theme,
      projectStart,
      projectEnd,
      zoom,
      tasks,
      categories,
    };

    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gantt_project.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setImportError("");
    } catch (e) {
      console.error(e);
      setImportError(t(lang, "exportError"));
    }
  }

  function handleImportClick() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  }

  function handleImportFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const data = JSON.parse(text);

        if (!data || typeof data !== "object") {
          throw new Error("JSON is not an object.");
        }

        if (typeof data.projectStart === "string") {
          setProjectStart(data.projectStart);
        }
        if (typeof data.projectEnd === "string") {
          setProjectEnd(data.projectEnd);
        }
        if (
          typeof data.zoom === "string" &&
          ["day", "week", "month", "quarter"].includes(data.zoom)
        ) {
          setZoom(data.zoom);
        }
        if (Array.isArray(data.tasks)) {
          setTasks(normalizeTasksOrder(data.tasks));
        }
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
        if (typeof data.lang === "string") {
          setLang(data.lang === "en" ? "en" : "sk");
        }
        if (typeof data.theme === "string") {
          setTheme(data.theme === "dark" ? "dark" : "light");
        }

        setSelectedTagFilter("");
        setSearchQuery("");
        setImportError("");
      } catch (err) {
        console.error(err);
        setImportError(t(lang, "importError"));
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function handlePrint(includeDate) {
    const root = document.documentElement;
    if (!includeDate) {
      root.classList.add("print-hide-date");
    } else {
      root.classList.remove("print-hide-date");
    }
    window.print();
    setTimeout(() => {
      root.classList.remove("print-hide-date");
    }, 500);
  }

  // legend handlers

  function handleLegendNameChange(id, value) {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, name: value } : cat))
    );
  }

  function handleLegendColorChange(id, value) {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === id ? { ...cat, color: value || cat.color } : cat
      )
    );
  }

  function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    const id = generateId("cat");
    const color = newCategoryColor || "#6366f1";
    const newCat = { id, name, color };
    setCategories((prev) => [...prev, newCat]);
    setNewCategoryName("");
  }

  function handleDeleteCategory(id) {
    if (!window.confirm(t(lang, "deleteCategoryConfirm"))) return;
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    setTasks((prev) =>
      prev.map((t) =>
        t.categoryId === id ? { ...t, categoryId: null } : t
      )
    );
  }

  return (
    <div className="gantt-app__inner">
      <header className="gantt-app__header">
        <h1 className="gantt-app__title">{t(lang, "title")}</h1>
        <div className="gantt-app__date-today">
          {t(lang, "todayPrefix")} {formatTodayString(lang, today)}
        </div>
      </header>

      <section className="gantt-app__controls">
        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "projectStartLabel")}
          </span>
          <input
            className="gantt-app__input"
            type="date"
            value={projectStart}
            onChange={(e) => setProjectStart(e.target.value)}
          />
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "projectEndLabel")}
          </span>
          <input
            className="gantt-app__input"
            type="date"
            value={projectEnd}
            onChange={(e) => setProjectEnd(e.target.value)}
          />
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">{t(lang, "zoomLabel")}</span>
          <select
            className="gantt-app__input"
            value={zoom}
            onChange={(e) => setZoom(e.target.value)}
          >
            <option value="day">{t(lang, "zoomDay")}</option>
            <option value="week">{t(lang, "zoomWeek")}</option>
            <option value="month">{t(lang, "zoomMonth")}</option>
            <option value="quarter">{t(lang, "zoomQuarter")}</option>
          </select>
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "tagFilterLabel")}
          </span>
          <select
            className="gantt-app__input"
            value={selectedTagFilter}
            onChange={(e) => setSelectedTagFilter(e.target.value)}
          >
            <option value="">{t(lang, "tagFilterAll")}</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "searchLabel")}
          </span>
          <input
            className="gantt-app__input"
            type="text"
            placeholder={t(lang, "searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "exportImportLabel")}
          </span>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="gantt-button gantt-button--primary"
              onClick={handleExportJSON}
            >
              {t(lang, "exportButton")}
            </button>
            <button
              type="button"
              className="gantt-button"
              style={{ background: "#e5e7eb" }}
              onClick={handleImportClick}
            >
              {t(lang, "importButton")}
            </button>
            <input
              type="file"
              accept=".json,application/json"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleImportFileChange}
            />
          </div>
          {importError && (
            <div className="gantt-app__error" style={{ marginTop: "0.25rem" }}>
              {importError}
            </div>
          )}
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">{t(lang, "printLabel")}</span>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="gantt-button"
              style={{ background: "#e5e7eb" }}
              onClick={() => handlePrint(true)}
            >
              {t(lang, "printWithDate")}
            </button>
            <button
              type="button"
              className="gantt-button"
              style={{ background: "#e5e7eb" }}
              onClick={() => handlePrint(false)}
            >
              {t(lang, "printWithoutDate")}
            </button>
          </div>
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "languageLabel")}
          </span>
          <select
            className="gantt-app__input"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="sk">{t(lang, "langSk")}</option>
            <option value="en">{t(lang, "langEn")}</option>
          </select>
        </label>

        <label className="gantt-app__field">
          <span className="gantt-app__label">
            {t(lang, "themeLabel")}
          </span>
          <select
            className="gantt-app__input"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="light">{t(lang, "themeLight")}</option>
            <option value="dark">{t(lang, "themeDark")}</option>
          </select>
        </label>
      </section>

      <section className="gantt-form">
        <h2 className="gantt-form__title">{t(lang, "newTaskTitle")}</h2>
        <form onSubmit={handleAddTask}>
          <div className="gantt-form__grid">
            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskName")}
              </label>
              <input
                className="gantt-form__input"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t(lang, "newTaskNamePlaceholder")}
              />
            </div>

            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskStart")}
              </label>
              <input
                className="gantt-form__input"
                type="date"
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
              />
            </div>

            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskEnd")}
              </label>
              <input
                className="gantt-form__input"
                type="date"
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
              />
            </div>

            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskColor")}
              </label>
              <input
                className="gantt-form__input"
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
              />
            </div>

            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskTags")}
              </label>
              <input
                className="gantt-form__input"
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder={t(lang, "newTaskTagsPlaceholder")}
              />
            </div>

            <div className="gantt-form__field">
              <label className="gantt-form__label">
                {t(lang, "newTaskProgress")}
              </label>
              <input
                className="gantt-form__input"
                type="number"
                min="0"
                max="100"
                value={newProgress}
                onChange={(e) => setNewProgress(e.target.value)}
              />
            </div>

            <div className="gantt-form__field">
              <button
                type="submit"
                className="gantt-button gantt-button--primary"
              >
                {t(lang, "newTaskAddButton")}
              </button>
            </div>
          </div>
        </form>
        {formError && (
          <div className="gantt-app__error" style={{ marginTop: "0.5rem" }}>
            {formError}
          </div>
        )}
      </section>

      <section className="gantt-legend">
        <div className="gantt-legend__header">
          <h2 className="gantt-legend__title">
            {t(lang, "legendTitle")}
          </h2>
          <p className="gantt-legend__hint">
            {t(lang, "legendHint")}
          </p>
        </div>
        <div className="gantt-legend__list">
          {categories.map((cat) => (
            <div key={cat.id} className="gantt-legend__item">
              <input
                className="gantt-legend__color"
                type="color"
                value={cat.color}
                onChange={(e) =>
                  handleLegendColorChange(cat.id, e.target.value)
                }
              />
              <input
                className="gantt-legend__input-name"
                type="text"
                value={cat.name}
                onChange={(e) =>
                  handleLegendNameChange(cat.id, e.target.value)
                }
                placeholder={t(lang, "legendNewCategoryPlaceholder")}
              />
              <span className="gantt-legend__usage">
                {(categoryUsage[cat.id] || 0) +
                  " " +
                  t(lang, "legendUsageSuffix")}
              </span>
              <button
                type="button"
                className="gantt-legend__delete"
                onClick={() => handleDeleteCategory(cat.id)}
                title={t(lang, "legendDeleteTitle")}
              >
                ✕
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="gantt-legend__item">
              <span>{t(lang, "legendNoCategories")}</span>
            </div>
          )}
        </div>
        <form
          className="gantt-legend__add-row"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddCategory();
          }}
        >
          <input
            className="gantt-legend__color"
            type="color"
            value={newCategoryColor}
            onChange={(e) => setNewCategoryColor(e.target.value)}
          />
          <input
            className="gantt-legend__input-name"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder={t(lang, "legendNewCategoryPlaceholder")}
          />
          <button
            type="submit"
            className="gantt-button gantt-button--primary"
          >
            {t(lang, "legendAddButton")}
          </button>
        </form>
      </section>

      {!isRangeValid && (
        <div className="gantt-app__error">
          {t(lang, "rangeInvalid")}
        </div>
      )}

      {isRangeValid && (
        <section className="gantt-app__content">
          <div
            className="gantt-scroll-inner"
            style={{
              width: `${gridWidthPx}px`,
              "--gantt-columns": buckets.length,
            }}
          >
            <div className="gantt-grid">
              <div className="gantt-grid__header">
                <div className="gantt-grid__column gantt-grid__column--label">
                  {t(lang, "headerTaskColumn")}
                </div>
                <div className="gantt-grid__timeline">
                  {buckets.map((bucket, index) => (
                    <div
                      key={bucket.id}
                      className={
                        "gantt-grid__day" +
                        (index === todayBucketIndex
                          ? " gantt-grid__day--today"
                          : "")
                      }
                    >
                      {bucket.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="gantt-grid__body">
                {filteredTasks.map((task) => {
                  const name = (task.name || "").toLowerCase();
                  const tagsCombined = (task.tags || [])
                    .join(" ")
                    .toLowerCase();
                  const isMatch =
                    searchQueryNormalized &&
                    (name.includes(searchQueryNormalized) ||
                      tagsCombined.includes(searchQueryNormalized));

                  return (
                    <TaskRow
                      key={task.id}
                      task={task}
                      buckets={buckets}
                      todayBucketIndex={todayBucketIndex}
                      categories={categories}
                      lang={lang}
                      onDelete={handleDeleteTask}
                      onTaskChange={handleTaskChange}
                      onDragStart={handleRowDragStart}
                      onDragOver={handleRowDragOver}
                      onDrop={handleRowDrop}
                      isDragOver={dragOverId === task.id}
                      isSearchMatch={isMatch}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);