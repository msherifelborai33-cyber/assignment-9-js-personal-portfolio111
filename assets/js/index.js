// ^ Write your JavaScript code here

var html = document.documentElement
var body = document.body

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch (error) {}
}

function getSetting(key) {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    return null
  }
}

function removeSetting(key) {
  try {
    localStorage.removeItem(key)
  } catch (error) {}
}

function swapClasses(element, removeList, addList) {
  for (var i = 0; i < removeList.length; i++) {
    element.classList.remove(removeList[i])
  }
  for (var j = 0; j < addList.length; j++) {
    element.classList.add(addList[j])
  }
}

var navLinks = document.querySelectorAll(".nav-links a")
var navLinksBox = document.querySelector(".nav-links")
var navSections = []

for (var n = 0; n < navLinks.length; n++) {
  var targetId = navLinks[n].getAttribute("href").replace("#", "")
  var targetSection = document.getElementById(targetId)
  if (targetSection != null) {
    navSections.push({ link: navLinks[n], section: targetSection })
  }
}

function updateActiveLink() {
  var scrollPosition = window.scrollY + 140
  var activeItem = navSections[0]

  for (var i = 0; i < navSections.length; i++) {
    if (scrollPosition >= navSections[i].section.offsetTop) {
      activeItem = navSections[i]
    }
  }

  var reachedBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5
  if (reachedBottom) {
    activeItem = navSections[navSections.length - 1]
  }

  for (var j = 0; j < navSections.length; j++) {
    if (navSections[j] == activeItem) {
      navSections[j].link.classList.add("active")
      navSections[j].link.setAttribute("aria-current", "page")
    } else {
      navSections[j].link.classList.remove("active")
      navSections[j].link.removeAttribute("aria-current")
    }
  }
}

var menuButton = document.querySelector(".mobile-menu-btn")
if (menuButton == null) {
  menuButton = document.createElement("button")
  menuButton.type = "button"
  menuButton.className = "mobile-menu-btn text-2xl text-slate-700 dark:text-white px-2 cursor-pointer"
  menuButton.setAttribute("aria-label", "فتح القائمة")
  menuButton.setAttribute("aria-expanded", "false")
  menuButton.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>'
  navLinksBox.parentElement.insertBefore(menuButton, navLinksBox)
}

function setMenu(open) {
  if (open) {
    navLinksBox.classList.add("active")
  } else {
    navLinksBox.classList.remove("active")
  }
  menuButton.setAttribute("aria-expanded", open ? "true" : "false")
  menuButton.innerHTML = open ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>' : '<i class="fa-solid fa-bars" aria-hidden="true"></i>'
}

menuButton.addEventListener("click", function () {
  setMenu(navLinksBox.classList.contains("active") == false)
})

for (var m = 0; m < navLinks.length; m++) {
  navLinks[m].addEventListener("click", function () {
    setMenu(false)
  })
}

var themeToggleButton = document.getElementById("theme-toggle-button")

function setTheme(theme) {
  if (theme == "dark") {
    html.classList.add("dark")
  } else {
    html.classList.remove("dark")
  }
  themeToggleButton.setAttribute("aria-pressed", theme == "dark" ? "true" : "false")
  saveSetting("theme", theme)
}

themeToggleButton.addEventListener("click", function () {
  if (html.classList.contains("dark")) {
    setTheme("light")
  } else {
    setTheme("dark")
  }
})

var savedTheme = getSetting("theme")
if (savedTheme == "light" || savedTheme == "dark") {
  setTheme(savedTheme)
} else {
  themeToggleButton.setAttribute("aria-pressed", html.classList.contains("dark") ? "true" : "false")
}

var filterButtons = document.querySelectorAll(".portfolio-filter")
var portfolioItems = document.querySelectorAll(".portfolio-item")

var activeFilterClasses = ["bg-linear-to-r", "from-primary", "to-secondary", "text-white", "hover:shadow-lg", "hover:shadow-primary/50"]
var inactiveFilterClasses = ["bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-700", "border", "border-slate-300", "dark:border-slate-700"]

function filterPortfolio(category) {
  for (var i = 0; i < filterButtons.length; i++) {
    var button = filterButtons[i]
    if (button.getAttribute("data-filter") == category) {
      swapClasses(button, inactiveFilterClasses, activeFilterClasses)
      button.classList.add("active")
      button.setAttribute("aria-pressed", "true")
    } else {
      swapClasses(button, activeFilterClasses, inactiveFilterClasses)
      button.classList.remove("active")
      button.setAttribute("aria-pressed", "false")
    }
  }

  for (var j = 0; j < portfolioItems.length; j++) {
    var item = portfolioItems[j]
    var itemCategory = item.getAttribute("data-category")
    if (category == "all" || itemCategory == category) {
      item.classList.remove("hidden")
      item.animate([{ opacity: 0, transform: "translateY(12px) scale(0.97)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease" })
    } else {
      item.classList.add("hidden")
    }
  }
}

for (var f = 0; f < filterButtons.length; f++) {
  filterButtons[f].addEventListener("click", function () {
    filterPortfolio(this.getAttribute("data-filter"))
  })
}

var carousel = document.getElementById("testimonials-carousel")
var carouselCards = carousel.querySelectorAll(".testimonial-card")
var indicatorsBox = document.querySelector('[aria-label="مؤشرات التوصيات"]')
var nextButton = document.getElementById("next-testimonial")
var prevButton = document.getElementById("prev-testimonial")
var carouselWrapper = carousel.parentElement.parentElement
var currentSlide = 0
var autoPlayTimer = null

var indicatorActiveClasses = ["bg-accent"]
var indicatorInactiveClasses = ["bg-slate-400", "dark:bg-slate-600"]

function getVisibleCards() {
  var width = window.innerWidth
  if (width >= 1024) {
    return 3
  }
  if (width >= 640) {
    return 2
  }
  return 1
}

function getLastSlide() {
  return carouselCards.length - getVisibleCards()
}

function buildIndicators() {
  indicatorsBox.innerHTML = ""
  for (var i = 0; i <= getLastSlide(); i++) {
    var dot = document.createElement("button")
    dot.type = "button"
    dot.className = "carousel-indicator w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 cursor-pointer " + indicatorInactiveClasses.join(" ")
    dot.setAttribute("role", "tab")
    dot.setAttribute("aria-label", "التوصية " + (i + 1))
    dot.setAttribute("aria-selected", "false")
    dot.setAttribute("data-index", i)
    dot.addEventListener("click", function () {
      goToSlide(Number(this.getAttribute("data-index")))
      startAutoPlay()
    })
    indicatorsBox.appendChild(dot)
  }
}

function updateIndicators() {
  var dots = indicatorsBox.querySelectorAll(".carousel-indicator")
  for (var i = 0; i < dots.length; i++) {
    if (i == currentSlide) {
      swapClasses(dots[i], indicatorInactiveClasses, indicatorActiveClasses)
      dots[i].setAttribute("aria-selected", "true")
    } else {
      swapClasses(dots[i], indicatorActiveClasses, indicatorInactiveClasses)
      dots[i].setAttribute("aria-selected", "false")
    }
  }
}

function getDirectionSign() {
  return window.getComputedStyle(html).direction == "rtl" ? 1 : -1
}

function goToSlide(index) {
  var lastSlide = getLastSlide()
  if (index > lastSlide) {
    index = lastSlide
  }
  if (index < 0) {
    index = 0
  }
  currentSlide = index
  var step = 100 / getVisibleCards()
  carousel.style.transform = "translateX(" + getDirectionSign() * currentSlide * step + "%)"
  updateIndicators()
}

function nextSlide() {
  if (currentSlide >= getLastSlide()) {
    goToSlide(0)
  } else {
    goToSlide(currentSlide + 1)
  }
}

function prevSlide() {
  if (currentSlide <= 0) {
    goToSlide(getLastSlide())
  } else {
    goToSlide(currentSlide - 1)
  }
}

function stopAutoPlay() {
  if (autoPlayTimer != null) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

function startAutoPlay() {
  stopAutoPlay()
  autoPlayTimer = setInterval(nextSlide, 5000)
}

nextButton.addEventListener("click", function () {
  nextSlide()
  startAutoPlay()
})

prevButton.addEventListener("click", function () {
  prevSlide()
  startAutoPlay()
})

carouselWrapper.addEventListener("mouseenter", stopAutoPlay)
carouselWrapper.addEventListener("mouseleave", startAutoPlay)
carouselWrapper.addEventListener("focusin", stopAutoPlay)
carouselWrapper.addEventListener("focusout", startAutoPlay)

var touchStartX = 0
carousel.addEventListener("touchstart", function (event) {
  touchStartX = event.touches[0].clientX
  stopAutoPlay()
}, { passive: true })

carousel.addEventListener("touchend", function (event) {
  var distance = event.changedTouches[0].clientX - touchStartX
  if (Math.abs(distance) > 50) {
    if (distance * getDirectionSign() > 0) {
      nextSlide()
    } else {
      prevSlide()
    }
  }
  startAutoPlay()
}, { passive: true })

var resizeTimer = null
window.addEventListener("resize", function () {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(function () {
    buildIndicators()
    goToSlide(currentSlide)
    updateActiveLink()
  }, 100)
})

buildIndicators()
goToSlide(0)
startAutoPlay()

var customSelects = document.querySelectorAll(".custom-select")

function closeSelect(select) {
  select.parentElement.querySelector(".custom-options").classList.add("hidden")
  select.setAttribute("aria-expanded", "false")
  select.querySelector("i").style.transform = ""
}

function closeAllSelects() {
  for (var i = 0; i < customSelects.length; i++) {
    closeSelect(customSelects[i])
  }
}

function openSelect(select) {
  closeAllSelects()
  select.parentElement.querySelector(".custom-options").classList.remove("hidden")
  select.setAttribute("aria-expanded", "true")
  select.querySelector("i").style.transform = "rotate(180deg)"
}

function toggleSelect(select) {
  if (select.getAttribute("aria-expanded") == "true") {
    closeSelect(select)
  } else {
    openSelect(select)
  }
}

for (var s = 0; s < customSelects.length; s++) {
  customSelects[s].addEventListener("click", function () {
    toggleSelect(this)
  })

  customSelects[s].addEventListener("keydown", function (event) {
    if (event.key == "Enter" || event.key == " ") {
      event.preventDefault()
      toggleSelect(this)
    }
  })

  var options = customSelects[s].parentElement.querySelectorAll(".custom-option")
  for (var o = 0; o < options.length; o++) {
    options[o].addEventListener("click", function () {
      var wrapper = this.parentElement.parentElement
      var currentSelect = wrapper.querySelector(".custom-select")
      var selectedText = currentSelect.querySelector(".selected-text")
      var allOptions = wrapper.querySelectorAll(".custom-option")

      for (var k = 0; k < allOptions.length; k++) {
        allOptions[k].classList.remove("bg-primary/20", "font-bold")
        allOptions[k].setAttribute("aria-selected", "false")
      }
      this.classList.add("bg-primary/20", "font-bold")
      this.setAttribute("aria-selected", "true")

      selectedText.textContent = this.getAttribute("data-value")
      swapClasses(selectedText, ["text-slate-500", "dark:text-slate-400"], ["text-slate-800", "dark:text-white"])
      currentSelect.setAttribute("data-selected", this.getAttribute("data-value"))
      closeSelect(currentSelect)
    })
  }
}

document.addEventListener("click", function (event) {
  if (event.target.closest(".custom-select-wrapper") == null) {
    closeAllSelects()
  }
})

var contactForm = document.querySelector("#contact form")
contactForm.addEventListener("submit", function (event) {
  event.preventDefault()
  var submitButton = contactForm.querySelector('button[type="submit"]')
  var oldHtml = submitButton.innerHTML
  submitButton.innerHTML = '<i class="fa-solid fa-check me-2" aria-hidden="true"></i> تم الإرسال بنجاح'
  submitButton.disabled = true
  contactForm.reset()

  for (var i = 0; i < customSelects.length; i++) {
    var text = customSelects[i].querySelector(".selected-text")
    text.textContent = customSelects[i].getAttribute("data-name") == "budget" ? "اختر الميزانية" : "اختر نوع المشروع"
    swapClasses(text, ["text-slate-800", "dark:text-white"], ["text-slate-500", "dark:text-slate-400"])
    customSelects[i].removeAttribute("data-selected")
  }
  var selectedOptions = document.querySelectorAll(".custom-option.font-bold")
  for (var j = 0; j < selectedOptions.length; j++) {
    selectedOptions[j].classList.remove("bg-primary/20", "font-bold")
  }

  setTimeout(function () {
    submitButton.innerHTML = oldHtml
    submitButton.disabled = false
  }, 2500)
})

var settingsToggle = document.getElementById("settings-toggle")
var settingsSidebar = document.getElementById("settings-sidebar")
var closeSettingsButton = document.getElementById("close-settings")
var resetSettingsButton = document.getElementById("reset-settings")
var colorsGrid = document.getElementById("theme-colors-grid")
var fontOptions = document.querySelectorAll(".font-option")

var fontClasses = {
  alexandria: "font-alexandria",
  tajawal: "font-tajawal",
  cairo: "font-cairo",
}

var themeColors = [
  { name: "نيلي", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
  { name: "أزرق", primary: "#3b82f6", secondary: "#06b6d4", accent: "#8b5cf6" },
  { name: "أخضر", primary: "#10b981", secondary: "#14b8a6", accent: "#84cc16" },
  { name: "وردي", primary: "#f43f5e", secondary: "#ec4899", accent: "#f59e0b" },
  { name: "برتقالي", primary: "#f97316", secondary: "#f59e0b", accent: "#ef4444" },
  { name: "بنفسجي", primary: "#8b5cf6", secondary: "#a855f7", accent: "#06b6d4" },
  { name: "سماوي", primary: "#06b6d4", secondary: "#3b82f6", accent: "#10b981" },
  { name: "ذهبي", primary: "#eab308", secondary: "#f97316", accent: "#ef4444" },
]

function openSettings() {
  settingsSidebar.classList.remove("translate-x-full")
  settingsSidebar.setAttribute("aria-hidden", "false")
  settingsToggle.setAttribute("aria-expanded", "true")
}

function closeSettings() {
  settingsSidebar.classList.add("translate-x-full")
  settingsSidebar.setAttribute("aria-hidden", "true")
  settingsToggle.setAttribute("aria-expanded", "false")
}

settingsToggle.addEventListener("click", function () {
  if (settingsToggle.getAttribute("aria-expanded") == "true") {
    closeSettings()
  } else {
    openSettings()
  }
})

closeSettingsButton.addEventListener("click", closeSettings)

document.addEventListener("keydown", function (event) {
  if (event.key == "Escape") {
    closeSettings()
    closeAllSelects()
    setMenu(false)
  }
})

document.addEventListener("click", function (event) {
  var insideSidebar = settingsSidebar.contains(event.target)
  var onToggle = settingsToggle.contains(event.target)
  if (insideSidebar == false && onToggle == false) {
    closeSettings()
  }
})

function applyFont(fontName) {
  if (fontClasses[fontName] == undefined) {
    fontName = "tajawal"
  }
  for (var key in fontClasses) {
    body.classList.remove(fontClasses[key])
  }
  body.classList.add(fontClasses[fontName])

  for (var i = 0; i < fontOptions.length; i++) {
    var isSelected = fontOptions[i].getAttribute("data-font") == fontName
    if (isSelected) {
      fontOptions[i].classList.add("active")
      fontOptions[i].style.borderColor = "var(--color-primary)"
      fontOptions[i].style.backgroundColor = "color-mix(in oklab, var(--color-primary) 10%, transparent)"
    } else {
      fontOptions[i].classList.remove("active")
      fontOptions[i].style.borderColor = ""
      fontOptions[i].style.backgroundColor = ""
    }
    fontOptions[i].setAttribute("aria-checked", isSelected ? "true" : "false")
  }
  saveSetting("font", fontName)
}

for (var x = 0; x < fontOptions.length; x++) {
  fontOptions[x].addEventListener("click", function () {
    applyFont(this.getAttribute("data-font"))
  })
}

function buildColorOptions() {
  colorsGrid.innerHTML = ""
  for (var i = 0; i < themeColors.length; i++) {
    var color = themeColors[i]
    var button = document.createElement("button")
    button.type = "button"
    button.style.cssText = "height:3rem;border-radius:.75rem;border:2px solid transparent;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;transition:transform .2s ease"
    button.style.background = "linear-gradient(135deg, " + color.primary + ", " + color.secondary + ", " + color.accent + ")"
    button.setAttribute("role", "radio")
    button.setAttribute("aria-label", "لون " + color.name)
    button.setAttribute("aria-checked", "false")
    button.setAttribute("title", color.name)
    button.setAttribute("data-index", i)
    button.innerHTML = '<i class="fa-solid fa-check text-white" style="display:none" aria-hidden="true"></i>'
    button.addEventListener("click", function () {
      applyColor(Number(this.getAttribute("data-index")), true)
    })
    button.addEventListener("mouseenter", function () {
      this.style.transform = "scale(1.08)"
    })
    button.addEventListener("mouseleave", function () {
      this.style.transform = ""
    })
    colorsGrid.appendChild(button)
  }
}

function markColor(index) {
  var buttons = colorsGrid.querySelectorAll("button")
  for (var i = 0; i < buttons.length; i++) {
    var isSelected = i == index
    buttons[i].setAttribute("aria-checked", isSelected ? "true" : "false")
    buttons[i].querySelector("i").style.display = isSelected ? "block" : "none"
    buttons[i].style.borderColor = isSelected ? "#fff" : "transparent"
    buttons[i].style.boxShadow = isSelected ? "0 0 0 2px " + themeColors[index].primary : "none"
  }
}

function applyColor(index, shouldSave) {
  if (themeColors[index] == undefined) {
    index = 0
  }
  var color = themeColors[index]
  html.style.setProperty("--color-primary", color.primary)
  html.style.setProperty("--color-secondary", color.secondary)
  html.style.setProperty("--color-accent", color.accent)

  var themeMeta = document.querySelector('meta[name="theme-color"]')
  if (themeMeta != null) {
    themeMeta.setAttribute("content", color.primary)
  }

  markColor(index)
  if (shouldSave) {
    saveSetting("colorIndex", index)
  }
}

resetSettingsButton.addEventListener("click", function () {
  removeSetting("font")
  removeSetting("colorIndex")
  html.style.removeProperty("--color-primary")
  html.style.removeProperty("--color-secondary")
  html.style.removeProperty("--color-accent")
  var themeMeta = document.querySelector('meta[name="theme-color"]')
  if (themeMeta != null) {
    themeMeta.setAttribute("content", themeColors[0].primary)
  }
  markColor(0)
  applyFont("tajawal")
  removeSetting("font")
})

buildColorOptions()
markColor(0)
applyFont(getSetting("font") || "tajawal")
var savedColor = getSetting("colorIndex")
if (savedColor != null) {
  applyColor(Number(savedColor), false)
}

var scrollTopButton = document.getElementById("scroll-to-top")

function toggleScrollTopButton() {
  if (window.scrollY > 300) {
    swapClasses(scrollTopButton, ["opacity-0", "invisible"], ["opacity-100", "visible"])
  } else {
    swapClasses(scrollTopButton, ["opacity-100", "visible"], ["opacity-0", "invisible"])
  }
}

window.addEventListener("scroll", function () {
  toggleScrollTopButton()
  updateActiveLink()
})

scrollTopButton.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" })
})

toggleScrollTopButton()
updateActiveLink()