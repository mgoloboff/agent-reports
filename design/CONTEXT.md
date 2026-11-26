# Gen Report — Project Context

> קרא את הקובץ הזה לפני כל עבודה על הפרויקט הזה. הוא ה-source of truth.

---

## מה הפרויקט

**Gen Report** הוא Investigation — מוצר companion שנבנה על גבי מערכת LEADS (Real-Time Reports) של MinuteMedia. LEADS הוא B2B SaaS לאנליסטים בתחום media/advertising.

כשה-AI מזהה אנומליה בטבלת הנתונים, האנליסט יכול לפתוח Investigation — חוויה נפרדת, ויזואלית-פירסט, שעוזרת לו להבין את ה-"למה" מאחורי הנתון.

**repo path:** `design-team/generative-ui-reports/`

---

## ארכיטקטורת המוצר (החלטה קריטית)

### Investigation הוא companion product — לא tab בתוך LEADS

זה ה-pivot המרכזי. העיצוב המוקדם ניסה לשים את ה-investigation כ-tab שני בתוך LEADS — תמיד הרגיש כמו "טבלה עם אילוסטרציות". ה-call הנכון:

**Investigation נפתח מהטבלה** (AnomalyFlag → "Investigate") **אבל חי בחלון משלו** — URL ייחודי, ללא navigation של LEADS, ללא header/logo. מוצר עצמאי שחולק את אותו data layer.

אנלוגים בשוק: GA4 Explore, Looker Studio, Mode AI, Tableau Pulse.

**Flow:**
1. אנליסט נמצא בטבלת LEADS
2. AI מדגיש שורה עם AnomalyFlag (מקסימום 3–5 בו-זמנית)
3. Hover על השורה → כפתור "Investigate" מופיע
4. לחיצה → Investigation נפתח כ-tab חדש בתוך האפליקציה
5. בתוך ה-tab יש כפתור detach (↗) → פותח window עצמאי בURL ייחודי
6. האנליסט יכול לגרור את החלון למסך שני

**שאלות פתוחות:**
- האם אפשר לפתוח Investigation ישירות (בלי trigger מהטבלה)?
- מה קורה כשסוגרים investigation — נשמר ל-history או נעלם?
- מה שם המוצר?

---

## המשתמש הראשי

**Ad Operations Analyst** — עובד תחת לחץ זמן, אחראי על נתוני קמפיינים ל-clients, בא מ-Excel. AI הוא "compass not driver" — מציע, האנליסט מחליט. שום דבר לא קורה אוטומטי.

---

## Design System

| פרמטר | ערך |
|---|---|
| **ספריית UI** | Ant Design — זהה ל-LEADS הקיים |
| **גרפים** | AntV G2Plot (המלצה, first-party Ant stack) או Apache ECharts |
| **שפה ויזואלית** | זהה ל-LEADS — לא DS חדש |
| **פונטים** | כמו שקיים ב-LEADS (טרם אומת — נדרש screenshot) |
| **צבעים** | כמו שקיים ב-LEADS (טרם אומת — נדרש screenshot) |

**חשוב: הוויזואל הראשון שנבנה (artifact) היה שגוי:**
- פונט Poppins — לא מה-LEADS
- רקע #faf8ff (סגלגל) — לא מה-LEADS
- גרדיאנטים צבעוניים בכל מקום — יותר מדי AI signaling

**לפני עיצוב מחדש:** Matias צריך לשלוח screenshot או Figma של LEADS כדי לאמת את השפה הויזואלית.

---

## כיוון עיצובי (מ-Matias)

1. **Visual-first** — יותר גרפים, פחות מלל. Investigation הוא dashboard ויזואלי, לא report כתוב עם כמה charts בצד
2. **AI signaling מרוסן** — לא לצעוק "AI" בכל פינה. גרדיאנט אחד לכל היותר, בשימוש ממוקד
3. **ללא LEADS header/logo** — זה feature, לא standalone app
4. **Email draft panel** — להראות כמו Gmail Compose ממש — UI של Gmail
5. **Companion product shell** — חלון נקי, ללא nav של LEADS

---

## סדר הסקציות ב-Investigation (מ-phase-3-design.md)

1. **AnomalyHeader** — כותרת + metric callout בלבד (ללא AI summary)
2. **EvidenceSnapshot** — live read-only table, מתמוטט לסיכום אחרי גלילה ראשונה
3. **AI summary** — מתחת ל-EvidenceSnapshot, "Based on" disclosure
4. **AIInsightCards** — כרטיסי AI עם Verify popover (לא one-click)
5. **InvestigationCharts** — גרפים שנוצרו על ידי AI
6. **[Thread content גדל כאן]** — כל steering exchange מוסיף content
7. **ActionSuggestionChips + EmailDraftPanel** (Gmail Compose style)
8. **SteeringInput** — sticky bottom, content גדל מעליו

---

## החלטות עיצוב מרכזיות

| נושא | החלטה |
|---|---|
| Verify flow | Popover עם שדה "What did you verify this against?" — לא one-click |
| Email gate | "Open in email" נעול עד שלפחות finding אחד מאומת |
| EvidenceSnapshot | Live read-only table component (לא screenshot) |
| AnomalyFlag cap | מקסימום 3–5 בו-זמנית, highest confidence בלבד |
| AI summary position | מתחת ל-EvidenceSnapshot — data לפני מסקנה |
| Verified border | ירוק (#00c875) — assertion of accuracy |
| Scheduled reports | AI מושבת לחלוטין — badge: "Scheduled run · AI off" |

---

## Gaps ידועים (מ-Phase 4 Critique)

- Tab management: naming convention, close action, overflow לשלושה investigations ומעלה
- Resume state: session dividers + AI summary banner כשחוזרים
- Dark mode tokens
- ActionSuggestionChips: מקור התוכן (AI? static?)
- EmailDraftPanel: sync state אחרי "Open in email"
- Feedback loop על AnomalyFlag quality

---

## קבצים

| קובץ | תוכן |
|---|---|
| `phase-1-framing.md` | Strategist + Researcher — problem frame, user segments, mental models |
| `phase-2-architecture.md` | Architecture המקורי — superseded ע"י companion product pivot |
| `phase-3-design.md` | Design spec מלא עם כל הfixes מ-Phase 4 |
| `phase-4-critique.md` | 14 findings — 5 תוקנו, שאר documented |
| `design-state.md` | מצב Design לאחר Phase 4 (ישן יותר מקובץ זה) |
| `CONTEXT.md` | הקובץ הזה — source of truth |
