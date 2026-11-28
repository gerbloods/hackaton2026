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
  outline: "#77B59F",
  coral: "#FC8B77",
  coralInk: "#A84535",
  coralLight: "#FFDFD3",
  gold: "#F6BE65",
  white: "#FFFFFF",
}

const family = font("nunito", { weights: [400, 700, 800, 900] })
const clockFamily = font("jetbrains-mono", { weights: [700] })
theme({ fontFamily: family })

const icons = {
  sunrise: assetIcon("lucide:sunrise"),
  home: assetIcon("lucide:house"),
  survey: assetIcon("lucide:clipboard-check"),
  history: assetIcon("lucide:calendar-days"),
  moon: assetIcon("lucide:moon"),
  smile: assetIcon("lucide:smile"),
  meh: assetIcon("lucide:meh"),
  frown: assetIcon("lucide:frown"),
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

const clockPositions: Record<Mood, { x: number, y: number, angle: number }> = {
  bright: { x: 0.492, y: 0.653, angle: 0 },
  calm: { x: 0.494, y: 0.651, angle: 0 },
  tired: { x: 0.461, y: 0.658, angle: 8 },
  exhausted: { x: 0.493, y: 0.653, angle: 0 },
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

function padTime(value: number) {
  return String(value).padStart(2, "0")
}

function shortDate(date: Date) {
  return `${date.getDate()} ${dayMonthNames[date.getMonth()]}`
}

function moodOf(entry: Pick<Entry, "rest" | "duration">): Mood {
  if (entry.rest === "yes") return "bright"
  if (entry.rest === "somewhat") return "calm"
  return entry.duration === "under-5" ? "exhausted" : "tired"
}

function label(text: string | (() => string), size: number, weight: number, color = palette.ink) {
  return UIText(text).style({ fontFamily: family, fontSize: size, fontWeight: weight, color })
}

function icon(source: SvgSource, size: number, color = palette.ink) {
  return UIImage(source).style({ width: size, height: size, tintColor: color, flexShrink: 0 })
}

function mascot(mood: Mood, size: number, clock?: UIText) {
  if (clock) {
    const position = clockPositions[mood]
    clock.style({
      position: "absolute", width: "46%", height: 28, lineHeight: 28,
      left: `${4 + 92 * position.x}%`,
      top: `${4 + 92 * position.y}%`,
      transform: `translate(-50%, -50%) rotate(${position.angle}deg)`,
    })
  }
  const extent = clock ? "clamp(152px, calc(46vh - 130px), 258px)" : size
  return UIColumn(
    UIImage(artwork[mood]).named("mascot-" + mood).style({
      width: "92%", height: "92%", objectFit: "contain",
    }),
    clock,
  ).style({
    width: extent, height: extent, flexShrink: 0, alignItems: "center", justifyContent: "center",
    position: "relative", backgroundColor: palette.white,
    borderRadius: clock ? 68 : size * 0.35,
    borderWidth: 1, borderColor: palette.line, overflow: "hidden",
    boxShadow: "0 5px 0 #D8E3D2",
  })
}

function rays(color: string, mirrored = false) {
  const direction = mirrored ? -1 : 1
  return UIColumn([-34, 0, 34].map((angle, index) =>
    UIColumn().style({
      width: index === 1 ? 21 : 16, height: 5, borderRadius: 3,
      backgroundColor: color, transform: `rotate(${angle * direction}deg)`,
    }),
  )).style({ width: 26, height: 42, gap: 6, justifyContent: "center", alignItems: "center" })
}

function brand() {
  return UIRow(
    icon(icons.sunrise, 27, palette.coralInk),
    label("Рассвет", 29, 900),
  ).style({ alignItems: "center", justifyContent: "center", gap: 8 })
}

function surveyButton(text: string, name: string, onClick: () => void, selected = false, primary = false) {
  return UIButton(label(text, 20, 800).style({ textAlign: "center" }))
    .named(name)
    .style({
      minHeight: 54, width: "100%", padding: 10, borderRadius: primary ? 28 : 19,
      backgroundColor: primary || selected ? palette.mintStrong : palette.mint,
      borderWidth: primary ? 0 : 2, borderColor: selected ? palette.ink : palette.outline,
      boxShadow: primary ? "0 4px 0 #74C1A3" : undefined,
      $pressed: { opacity: 0.88, transform: "scale(0.97)" },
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
    UIButton(icon(icons[tab], 20), label(text, 13, 800))
      .named("nav-" + tab)
      .style({
        flexBasis: 0, flexGrow: 1, height: 51, borderRadius: 20,
        flexDirection: "column", gap: 2,
        backgroundColor: active === tab
          ? tab === "home" ? palette.mintStrong : palette.coral
          : palette.paper,
        $pressed: { opacity: 0.78, transform: "scale(0.97)" },
      })
      .onClick(() => {
        if (active !== tab) onClick()
      }),
  )).style({
    width: "100%", maxWidth: 460, borderWidth: 2, borderColor: palette.outline,
    borderRadius: 25, padding: 4, gap: 4, backgroundColor: palette.paper, flexShrink: 0,
  })
}

function makeScreen(name: string, content: UIColumn, tab?: Tab, back?: () => void) {
  const scroll = UIScrollable(content.style({
    width: "100%", maxWidth: 460, alignItems: "center",
    gap: name === "home" ? "clamp(10px, calc(4vh - 13px), 23px)" : 16,
    paddingTop: 6, paddingBottom: 14, alignSelf: "center",
  })).style({ flexGrow: 1, flexBasis: 0, minHeight: 0, width: "100%", alignItems: "center" })

  const children = tab ? [scroll, nav(tab)] : [scroll]
  const screen = UIScreen(children).named(name).style({
    backgroundColor: palette.canvas, alignItems: "center", gap: 4,
    paddingTop: "max(safe-top, 16px)",
    paddingBottom: "max(safe-bottom, 12px)",
    paddingLeft: "max(safe-left, 16px)",
    paddingRight: "max(safe-right, 16px)",
  }).onOpen(() => {
    content.animateFrom({ opacity: 0, transform: "translateY(8px)", duration: 230, easing: "outCubic" })
  })
  if (back) screen.onBack(back)
  return screen
}

function showHome() {
  const now = signal(new Date())
  const today = entries.peek()[dateKey(now.peek())]
  const clock = UIText(() => {
    const time = now.value
    return `${padTime(time.getHours())}:${padTime(time.getMinutes())}`
  }).named("home-clock").style({
    fontFamily: clockFamily, fontSize: "clamp(16px, calc(5vh - 15px), 27px)",
    fontWeight: 700, color: "#FFF0C9",
    textAlign: "center", textWrap: "nowrap",
  })
  const date = label(() => shortDate(now.value), 15, 900)
  const seconds = label(() => `${padTime(now.value.getSeconds())} с`, 15, 800, palette.muted)
    .named("home-clock-seconds").style({ width: 38, textAlign: "center" })
  const clockMascot = mascot(today ? moodOf(today) : "bright", 258, clock)
  const leftRays = rays(palette.gold).style({ position: "absolute", top: 84, left: 2 })
  const rightRays = rays(palette.coral, true).style({ position: "absolute", bottom: 45, right: 2 })
  let timer: number | undefined
  function updateClock() {
    const time = new Date()
    now.value = time
    timer = setTimeout(updateClock, 1000 - time.getMilliseconds())
  }

  makeScreen("home", UIColumn(
    label(
      today ? "Сегодняшняя запись уже в дневнике."
        : "Отмечай, как ты спал — маскот будет менять настроение",
      18, 900,
    ).style({
      width: "100%", maxWidth: 355, paddingHorizontal: 19, paddingVertical: 12,
      textAlign: "center", fontSize: "clamp(15px, 4.6vw, 18px)",
      lineHeight: "clamp(19px, 5.7vw, 23px)", borderRadius: 32, backgroundColor: palette.mint,
    }),
    UIColumn(
      leftRays, rightRays, clockMascot,
      UIRow(date, UIColumn().style({
        width: 4, height: 4, borderRadius: 2, backgroundColor: palette.outline,
      }), seconds).style({
        gap: 8, alignItems: "center", paddingHorizontal: 13, paddingVertical: 4,
        borderRadius: 14, backgroundColor: palette.mint,
      }),
    ).style({
      position: "relative", width: "100%", maxWidth: 348, gap: 12, alignItems: "center",
    }),
    UIColumn(
      UIRow(rays(palette.mintStrong), label("Рассвет", 51, 900).style({
        fontSize: "clamp(41px, 13vw, 51px)", lineHeight: "clamp(44px, 14.6vw, 57px)", textWrap: "nowrap",
      }), rays(palette.mintStrong, true)).style({ alignItems: "center", gap: 8 }),
      label("Просыпаться легче", 22, 800).style({ textAlign: "center" }),
    ).style({ alignItems: "center" }),
    surveyButton(today ? "Изменить запись" : "Начать", "start-survey", startSurvey, false, true)
      .style({ maxWidth: 355, marginTop: 8 }),
  ), "home").onOpen(() => {
    updateClock()
    clockMascot.animateFrom({ transform: "translateY(9px) scale(0.97)", duration: 410, easing: "outCubic" })
    for (const accent of [leftRays, rightRays]) {
      accent.animateFrom({ opacity: 0, transform: "scale(0.45)", duration: 360, delay: 110, easing: "outBack" })
    }
  }).onClose(() => {
    if (timer !== undefined) clearTimeout(timer)
  }).open()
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
  return label(text, 33, 900).style({ width: "100%", textAlign: "center", lineHeight: 37 })
}

function surveyMascot(mood: Mood, size: number) {
  return UIRow(
    rays(palette.gold).style({ marginTop: -42 }),
    mascot(mood, size),
    rays(palette.coral, true).style({ marginTop: 35 }),
  ).style({ alignItems: "center", gap: 7 })
}

function startSurvey() {
  surveyDate = new Date()
  draft = { ...entries.peek()[dateKey(surveyDate)] }
  showDuration()
}

function showDuration() {
  makeScreen("duration", UIColumn(
    surveyHeader(1, showHome),
    surveyMascot("bright", 172),
    question("Сколько ты спал?"),
    UIColumn(durations.map(([value, text]) => surveyButton(text, "duration-" + value, () => {
      draft.duration = value
      showRest()
    }, draft.duration === value))).style({ width: "100%", gap: 8 }),
  ), "survey", showHome).open()
}

function showRest() {
  makeScreen("rest", UIColumn(
    surveyHeader(2, showDuration),
    surveyMascot("calm", 200),
    question("Ты выспался?"),
    UIColumn(restChoices.map(([value, text]) => surveyButton(text, "rest-" + value, () => {
      draft.rest = value
      showNote()
    }, draft.rest === value))).style({ width: "100%", gap: 9 }),
  ), undefined, showDuration).open()
}

function showNote() {
  if (!draft.duration || !draft.rest) return
  const duration = draft.duration
  const rest = draft.rest
  const input = UITextArea({
    height: 114, width: "100%", maxLength: 280, padding: 16, borderRadius: 23,
    borderWidth: 2, borderColor: palette.outline, backgroundColor: palette.paper,
    placeholder: "Напиши пару слов…", placeholderColor: palette.muted,
    fontFamily: family, fontSize: 17, color: palette.ink,
  }).named("sleep-note")
  input.value = draft.note ?? ""
  input.onChange(value => { draft.note = value })

  makeScreen("note", UIColumn(
    surveyHeader(3, showRest),
    surveyMascot(moodOf({ duration, rest }), 178),
    question("Как ты себя чувствуешь?"),
    input,
    surveyButton("Сохранить", "save-entry", () => {
      const note = input.value.trim()
      input.blur()
      entries.value = { ...entries.peek(), [dateKey(surveyDate)]: { duration, rest, note } }
      showHistory(surveyDate)
    }, false, true),
  ), undefined, showRest).open()
}

function calendarDay(day: number, month: Date, record?: Entry) {
  const date = new Date(month.getFullYear(), month.getMonth(), day)
  const selected = day === shownDay.value
  const isToday = dateKey(date) === dateKey(new Date())
  const mark = record && (record.rest === "yes" ? icons.smile : record.rest === "somewhat" ? icons.meh : icons.frown)

  return UIButton(
    label(String(day), 16, isToday || selected ? 900 : 700),
    mark && icon(mark, 13, record.rest === "no" ? palette.coralInk : palette.ink),
  ).named("day-" + dateKey(date)).style({
    flexGrow: 1, flexBasis: 0, height: 42, flexDirection: "column", gap: 1,
    borderRadius: 12, borderWidth: selected ? 2 : 1,
    borderColor: selected || isToday ? palette.outline : palette.line,
    backgroundColor: selected ? palette.mintStrong : isToday ? palette.mint : palette.paper,
    $pressed: { opacity: 0.78, transform: "scale(0.94)" },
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
      if (day < 1 || day > count) return UIColumn().style({ flexGrow: 1, flexBasis: 0, height: 42 })
      const key = dateKey(new Date(month.getFullYear(), month.getMonth(), day))
      return calendarDay(day, month, data[key])
    })).style({ width: "100%", gap: 4 }),
  )

  return UIColumn(
    UIRow(
      arrow("left", "previous-month", () => changeMonth(-1)),
      label(`${monthNames[month.getMonth()]} ${month.getFullYear()}`, 18, 900)
        .named("calendar-month").style({ flexGrow: 1, textAlign: "center" }),
      arrow("right", "next-month", () => changeMonth(1)),
    ).style({
      width: "100%", alignItems: "center", gap: 4, marginBottom: 6,
      backgroundColor: palette.mint, borderRadius: 18, padding: 3,
    }),
    UIRow(["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(day =>
      label(day, 13, 800, palette.muted).style({ flexGrow: 1, flexBasis: 0, textAlign: "center" }),
    )).style({ width: "100%", gap: 3, marginBottom: 3 }),
    ...rows,
  ).style({
    width: "100%", gap: 4, padding: 10, backgroundColor: palette.paper,
    borderColor: palette.outline, borderWidth: 2, borderRadius: 25,
  })
}

function entryDetails() {
  const month = shownMonth.value
  const day = shownDay.value
  const data = entries.value
  const entry = day === null ? undefined : data[dateKey(new Date(month.getFullYear(), month.getMonth(), day))]
  const heading = day === null ? "Выбери день" : shortDate(new Date(month.getFullYear(), month.getMonth(), day))
  const title = label(heading, 19, 900).named("selected-date")
  if (!entry) {
    return UIRow(
      icon(icons.moon, 26),
      UIColumn(title, label("Записи за этот день пока нет", 14, 700, palette.muted)).style({ gap: 3, flexGrow: 1 }),
    ).style({
      width: "100%", gap: 13, padding: 15, alignItems: "center",
      backgroundColor: palette.mint, borderRadius: 21, borderWidth: 1, borderColor: palette.outline,
    })
  }

  const mood = moodOf(entry)
  const duration = durations.find(([value]) => value === entry.duration)?.[1] ?? ""
  const children = [
    title.style({
      alignSelf: "flex-start", paddingHorizontal: 13, paddingVertical: 3,
      borderRadius: 14, backgroundColor: palette.mintStrong,
    }),
    UIRow(icon(icons.moon, 17), label(duration, 16, 900).named("saved-duration"))
      .style({ alignItems: "center", gap: 7 }),
    label(moods[mood], 14, 800, palette.muted).named("saved-rest"),
  ]
  if (entry.note) children.push(label(entry.note, 15, 700).named("saved-note").style({ width: "100%" }))

  return UIRow(
    mascot(mood, 82),
    UIColumn(children).style({ flexGrow: 1, flexBasis: 0, gap: 5 }),
  ).style({
    width: "100%", gap: 14, padding: 15, alignItems: "center",
    backgroundColor: entry.rest === "no" ? palette.coralLight : palette.mint,
    borderRadius: 23, borderWidth: 2, borderColor: palette.outline,
  })
}

function showHistory(date = new Date()) {
  shownMonth.value = date
  shownDay.value = date.getDate()
  makeScreen("history", UIColumn(
    brand(),
    UIRow(
      rays(palette.coral),
      label("История сна", 29, 900).style({
        backgroundColor: palette.mint, borderRadius: 24,
        paddingHorizontal: 16, paddingVertical: 6, textAlign: "center",
      }),
      rays(palette.coral, true),
    ).style({ alignItems: "center", justifyContent: "center", gap: 5, width: "100%" }),
    UIColumn(() => [calendar(), entryDetails()]).style({ width: "100%", gap: 12 }),
  ), "history", showHome).open()
}

showHome()
