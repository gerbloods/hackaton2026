type Duration = "under-5" | "5-to-7" | "7-to-9" | "over-9"
type Rest = "yes" | "somewhat" | "no"
type Mood = "bright" | "calm" | "tired" | "exhausted"
type Tab = "home" | "survey" | "history"

interface Entry {
  duration: Duration
  rest: Rest
  note: string
}

const palette = {
  ink: "#103B32",
  muted: "#486B5F",
  canvas: "#FCF1E3",
  paper: "#FFFAF2",
  mint: "#CBEADB",
  mintStrong: "#9DDEC3",
  line: "#9CCDBA",
  coral: "#FC8B77",
  coralLight: "#FFDFD3",
  white: "#FFFFFF",
}

const family = font("nunito", { weights: [400, 700, 800, 900] })
theme({ fontFamily: family })

const icons = {
  sunrise: assetIcon("lucide:sunrise"),
  home: assetIcon("lucide:house"),
  survey: assetIcon("lucide:clipboard-check"),
  history: assetIcon("lucide:calendar-days"),
  moon: assetIcon("lucide:moon"),
  left: assetIcon("lucide:arrow-left"),
  right: assetIcon("lucide:arrow-right"),
}

const artwork = {
  bright: asset("./img/mascot-bright.jpg"),
  calm: asset("./img/mascot-calm.jpg"),
  tired: asset("./img/mascot-tired.jpg"),
  exhausted: asset("./img/mascot-exhausted.jpg"),
}

const durations: Array<[Duration, string]> = [
  ["under-5", "Меньше 5 часов"],
  ["5-to-7", "5–7 часов"],
  ["7-to-9", "7–9 часов"],
  ["over-9", "Больше 9 часов"],
]

const restChoices: Array<[Rest, string]> = [
  ["yes", "Да"],
  ["somewhat", "Не совсем"],
  ["no", "Нет"],
]

const moods: Record<Mood, string> = {
  bright: "Выспался",
  calm: "Почти выспался",
  tired: "Не выспался",
  exhausted: "Не выспался",
}

const monthNames = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
]
const dayMonthNames = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
]

const entries = signal<Record<string, Entry>>({}).stored("rassvet.sleep.v1")
const shownMonth = signal(new Date())
const shownDay = signal<number | null>(new Date().getDate())

let surveyDate = new Date()
let draft: Partial<Entry> = {}

function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function moodOf(entry: Pick<Entry, "rest" | "duration">): Mood {
  if (entry.rest === "yes") return "bright"
  if (entry.rest === "somewhat") return "calm"
  return entry.duration === "under-5" ? "exhausted" : "tired"
}

function label(text: string, size: number, weight: number, color = palette.ink) {
  return UIText(text).style({ fontFamily: family, fontSize: size, fontWeight: weight, color })
}

function icon(source: SvgSource, size: number, color = palette.ink) {
  return UIImage(source).style({ width: size, height: size, tintColor: color, flexShrink: 0 })
}

function mascot(mood: Mood, size: number) {
  return UIColumn(
    UIImage(artwork[mood]).named("mascot-" + mood).style({
      width: "92%", height: "92%", objectFit: "contain",
    }),
  ).style({
    width: size, height: size, flexShrink: 0, alignItems: "center", justifyContent: "center",
    backgroundColor: palette.white, borderRadius: size * 0.28, borderWidth: 1,
    borderColor: palette.line, overflow: "hidden", boxShadow: "0 5px 0 #D8E3D2",
  })
}

function brand() {
  return UIRow(
    icon(icons.sunrise, 27, "#DA624F"),
    label("Рассвет", 29, 900),
  ).style({ alignItems: "center", justifyContent: "center", gap: 8 })
}

function surveyButton(text: string, name: string, onClick: () => void, selected = false, primary = false) {
  return UIButton(label(text, 20, 800).style({ textAlign: "center" }))
    .named(name)
    .style({
      minHeight: 52, width: "100%", padding: 10, borderRadius: primary ? 24 : 18,
      backgroundColor: primary || selected ? palette.mintStrong : palette.mint,
      borderWidth: 1, borderColor: primary || selected ? palette.ink : palette.line,
      $pressed: { opacity: 0.72 },
    })
    .onClick(onClick)
}

function arrow(direction: "left" | "right", name: string, onClick: () => void) {
  return UIButton(icon(icons[direction], 23))
    .named(name)
    .style({
      width: 44, height: 44, flexShrink: 0, borderRadius: 16,
      backgroundColor: palette.mint, $pressed: { opacity: 0.64 },
    })
    .onClick(onClick)
}

function nav(active: Tab) {
  const items: Array<[Tab, string, () => void]> = [
    ["home", "Главная", showHome],
    ["survey", "Опрос", startSurvey],
    ["history", "История", () => showHistory()],
  ]
  return UIRow(items.map(([tab, text, onClick]) =>
    UIButton(icon(icons[tab], 19), label(text, 13, 800))
      .named("nav-" + tab)
      .style({
        flexBasis: 0, flexGrow: 1, height: 51, borderRadius: 17,
        flexDirection: "column", gap: 2,
        backgroundColor: active === tab ? palette.coral : palette.paper,
        $pressed: { opacity: 0.65 },
      })
      .onClick(() => {
        if (active !== tab) onClick()
      }),
  )).style({
    width: "100%", maxWidth: 460, borderWidth: 1, borderColor: palette.line,
    borderRadius: 22, padding: 4, gap: 4, backgroundColor: palette.paper, flexShrink: 0,
  })
}

function openScreen(name: string, content: UIColumn, tab?: Tab, back?: () => void) {
  const scroll = UIScrollable(content.style({
    width: "100%", maxWidth: 460, alignItems: "center", gap: 16,
    paddingTop: 6, paddingBottom: 14, alignSelf: "center",
  })).style({ flexGrow: 1, flexBasis: 0, minHeight: 0, width: "100%", alignItems: "center" })

  const children = tab ? [scroll, nav(tab)] : [scroll]
  const screen = UIScreen(children).named(name).style({
    backgroundColor: palette.canvas, alignItems: "center", gap: 4,
    paddingTop: "max(safe-top, 16px)",
    paddingBottom: "max(safe-bottom, 12px)",
    paddingLeft: "max(safe-left, 16px)",
    paddingRight: "max(safe-right, 16px)",
  })
  if (back) screen.onBack(back)
  screen.open()
}

function showHome() {
  const today = entries.peek()[dateKey(new Date())]
  openScreen("home", UIColumn(
    brand(),
    UIColumn(
      mascot(today ? moodOf(today) : "bright", 218),
      label("Просыпаться легче", 34, 900).style({
        textAlign: "center", lineHeight: 38, width: "100%",
      }),
      label(
        today
          ? "Сегодняшняя запись уже в дневнике."
          : "Отмечай, как ты спал. Настроение маскота меняется вместе с твоими ответами.",
        17, 700, palette.muted,
      ).style({ textAlign: "center", lineHeight: 24, maxWidth: 285 }),
      surveyButton(today ? "Изменить запись" : "Начать", "start-survey", startSurvey, false, true),
    ).style({
      width: "100%", padding: 20, gap: 19, alignItems: "center",
      backgroundColor: palette.paper, borderColor: palette.line,
      borderWidth: 1, borderRadius: 29,
    }),
  ), "home")
}

function surveyHeader(step: number, back: () => void) {
  return UIColumn(
    UIRow(
      arrow("left", "survey-back", back),
      UIColumn(brand()).style({ flexGrow: 1, alignItems: "center" }),
      UIColumn().style({ width: 44 }),
    ).style({ width: "100%", alignItems: "center" }),
    label(`Вопрос ${step} из 3`, 15, 800).style({
      paddingLeft: 16, paddingRight: 16, paddingTop: 5, paddingBottom: 5,
      borderRadius: 14, backgroundColor: palette.mint,
    }),
    UIRow([1, 2, 3].map(index => UIColumn().style({
      height: 5, flexBasis: 0, flexGrow: 1, borderRadius: 3,
      backgroundColor: index <= step ? palette.coral : palette.mint,
    }))).style({ width: 132, gap: 6 }),
  ).style({ width: "100%", gap: 8, alignItems: "center" })
}

function question(text: string) {
  return label(text, 30, 900).style({ width: "100%", textAlign: "center", lineHeight: 35 })
}

function startSurvey() {
  surveyDate = new Date()
  draft = { ...entries.peek()[dateKey(surveyDate)] }
  showDuration()
}

function showDuration() {
  openScreen("duration", UIColumn(
    surveyHeader(1, showHome),
    mascot("bright", 152),
    question("Сколько ты спал?"),
    UIColumn(durations.map(([value, text]) => surveyButton(text, "duration-" + value, () => {
      draft.duration = value
      showRest()
    }, draft.duration === value))).style({ width: "100%", gap: 8 }),
  ), "survey", showHome)
}

function showRest() {
  openScreen("rest", UIColumn(
    surveyHeader(2, showDuration),
    mascot("calm", 192),
    question("Ты выспался?"),
    UIColumn(restChoices.map(([value, text]) => surveyButton(text, "rest-" + value, () => {
      draft.rest = value
      showNote()
    }, draft.rest === value))).style({ width: "100%", gap: 9 }),
  ), undefined, showDuration)
}

function showNote() {
  if (!draft.duration || !draft.rest) return
  const duration = draft.duration
  const rest = draft.rest
  const input = UITextArea({
    height: 110, width: "100%", maxLength: 280, padding: 15, borderRadius: 19,
    borderWidth: 1, borderColor: palette.line, backgroundColor: palette.paper,
    placeholder: "Напиши пару слов…", placeholderColor: palette.muted,
    fontFamily: family, fontSize: 17, color: palette.ink,
  }).named("sleep-note")
  input.value = draft.note ?? ""
  input.onChange(value => { draft.note = value })

  openScreen("note", UIColumn(
    surveyHeader(3, showRest),
    mascot(moodOf({ duration, rest }), 174),
    question("Как ты себя чувствуешь?"),
    input,
    surveyButton("Сохранить", "save-entry", () => {
      const note = input.value.trim()
      input.blur()
      entries.value = { ...entries.peek(), [dateKey(surveyDate)]: { duration, rest, note } }
      showHistory(surveyDate)
    }, false, true),
  ), undefined, showRest)
}

function calendarDay(day: number, month: Date, record?: Entry) {
  const date = new Date(month.getFullYear(), month.getMonth(), day)
  const selected = day === shownDay.value
  const isToday = dateKey(date) === dateKey(new Date())
  const mood = record ? moodOf(record) : null
  const dot = mood === "bright" ? "#288261" : mood === "calm" ? "#A05C14" : "#CA5442"

  return UIButton(
    label(String(day), 16, isToday || selected ? 900 : 700),
    UIColumn().style({
      width: 5, height: 5, borderRadius: 3,
      backgroundColor: record ? dot : "transparent",
    }),
  ).named("day-" + dateKey(date)).style({
    flexGrow: 1, flexBasis: 0, height: 40, flexDirection: "column", gap: 1,
    borderRadius: 12, borderWidth: 1,
    borderColor: selected ? palette.ink : isToday ? palette.line : "transparent",
    backgroundColor: selected ? palette.mintStrong : palette.paper,
    $pressed: { opacity: 0.64 },
  }).onClick(() => { shownDay.value = day })
}

function changeMonth(offset: number) {
  const next = new Date(shownMonth.peek().getFullYear(), shownMonth.peek().getMonth() + offset, 1)
  const today = new Date()
  const prefix = dateKey(next).slice(0, 7)
  const latest = Object.keys(entries.peek()).filter(key => key.startsWith(prefix + "-")).sort().pop()
  shownDay.value = prefix === dateKey(today).slice(0, 7)
    ? today.getDate()
    : latest ? Number(latest.slice(-2)) : null
  shownMonth.value = next
}

function calendar() {
  const month = shownMonth.value
  const data = entries.value
  const first = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const rows = Array.from({ length: Math.ceil((first + count) / 7) }, (_, row) =>
    UIRow(Array.from({ length: 7 }, (_, column) => {
      const day = row * 7 + column - first + 1
      if (day < 1 || day > count) return UIColumn().style({ flexGrow: 1, flexBasis: 0, height: 40 })
      const key = dateKey(new Date(month.getFullYear(), month.getMonth(), day))
      return calendarDay(day, month, data[key])
    })).style({ width: "100%", gap: 3 }),
  )

  return UIColumn(
    UIRow(
      arrow("left", "previous-month", () => changeMonth(-1)),
      label(`${monthNames[month.getMonth()]} ${month.getFullYear()}`, 18, 900)
        .named("calendar-month").style({ flexGrow: 1, textAlign: "center" }),
      arrow("right", "next-month", () => changeMonth(1)),
    ).style({ width: "100%", alignItems: "center", gap: 4, marginBottom: 4 }),
    UIRow(["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(day =>
      label(day, 13, 800, palette.muted).style({ flexGrow: 1, flexBasis: 0, textAlign: "center" }),
    )).style({ width: "100%", gap: 3, marginBottom: 3 }),
    ...rows,
  ).style({
    width: "100%", gap: 3, padding: 10, backgroundColor: palette.paper,
    borderColor: palette.line, borderWidth: 1, borderRadius: 23,
  })
}

function entryDetails() {
  const month = shownMonth.value
  const day = shownDay.value
  const data = entries.value
  const entry = day === null ? undefined : data[dateKey(new Date(month.getFullYear(), month.getMonth(), day))]
  const heading = day === null ? "Выбери день" : `${day} ${dayMonthNames[month.getMonth()]}`
  const title = label(heading, 19, 900).named("selected-date")
  if (!entry) {
    return UIRow(
      icon(icons.moon, 26),
      UIColumn(title, label("Записи за этот день пока нет", 14, 700, palette.muted)).style({ gap: 3, flexGrow: 1 }),
    ).style({
      width: "100%", gap: 13, padding: 15, alignItems: "center",
      backgroundColor: palette.mint, borderRadius: 20,
    })
  }

  const mood = moodOf(entry)
  const duration = durations.find(([value]) => value === entry.duration)?.[1] ?? ""
  const children = [
    title,
    label(duration, 16, 900).named("saved-duration"),
    label(moods[mood], 14, 800, palette.muted).named("saved-rest"),
  ]
  if (entry.note) children.push(label(entry.note, 15, 700).named("saved-note").style({ width: "100%" }))

  return UIRow(
    mascot(mood, 72),
    UIColumn(children).style({ flexGrow: 1, flexBasis: 0, gap: 3 }),
  ).style({
    width: "100%", gap: 14, padding: 15, alignItems: "center",
    backgroundColor: mood === "tired" || mood === "exhausted" ? palette.coralLight : palette.mint,
    borderRadius: 20,
  })
}

function showHistory(date = new Date()) {
  shownMonth.value = date
  shownDay.value = date.getDate()
  openScreen("history", UIColumn(
    brand(),
    question("История сна"),
    UIColumn(() => [calendar(), entryDetails()]).style({ width: "100%", gap: 12 }),
  ), "history", showHome)
}

showHome()
