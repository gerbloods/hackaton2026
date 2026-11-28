const title = UIText("LeCodes работает").named("title").style({
  color: "#ffffff",
  fontSize: 32,
  fontWeight: "700",
})


const status = UIText("Сборка и рендеринг готовы").named("status").style({
  color: "#b8c7df",
  fontSize: 18,
})


let taps = 0
const button = UIButton(UIText("Нажать"))
  .named("test-button")
  .style({
    backgroundColor: "#5b8cff",
    borderRadius: 12,
    padding: 16,
  })
  .onClick(() => {
    taps += 1
    status.text = `Проверка пройдена: ${taps}`
    button.style({ backgroundColor: taps % 2 === 0 ? "#5b8cff" : "#7c63e7" })
  })

  
UIScreen(
  UIColumn(
    title,
    status,
    button,
  ).style({
    width: "min(420px, 80vw)",
    alignItems: "center",
    gap: 24,
  }),
)
  .named("build-check")
  .style({
    backgroundColor: "#10131a",
    justifyContent: "center",
    alignItems: "center",
  })
  .open()
