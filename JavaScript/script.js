const storedData = JSON.parse(localStorage.getItem('events')) || []

// Automatically updates the date

const today = new Date()
const options = {day: 'numeric', month: 'short'}
const formattedDate = new Intl.DateTimeFormat(undefined, options).format(today)
document.getElementById("currentDate").textContent = formattedDate

// Dynamic divs with content

function getTodaysTasks(events){
    const todayIso = new Date().toISOString().slice(0, 10)
    const todaysTasks = {}

    Object.keys(events).forEach(date => {
        if(date === todayIso){
            const dayEvents = events[date] || []
            dayEvents.forEach(event => {
                if(!todaysTasks[event.category]){
                    todaysTasks[event.category] = []
                }
                todaysTasks[event.category].push(event)
            })
        }
    })
    return todaysTasks
}

function normalizeEvents(data){
    if(Array.isArray(data)){
        return data
    }

    if(typeof data === "object"){
        return Object.values(data).flat()
    }

    return []
}

const storedEvents = normalizeEvents(storedData)

function groupEventsByCategory(events){
    const grouped = {}

    events.forEach(event => {
        if(!event.category) return

        if(!grouped[event.category]){
            grouped[event.category] = []
        }

        grouped[event.category].push(event)
    })

    return grouped
}

//const tasksByCategory = groupEventsByCategory(storedEvents)
const todaysEvents = normalizeEvents(storedData)
const tasksByCategory = getTodaysTasks(storedData)

let selectedCategory = null

const divItems = [
    {id: 1, tasksNumber: '6', icon: 'heart.png', text: 'Health', color: '#eaf5f9'},
    {id:2, tasksNumber: '5', icon: 'work.png', text: 'Work', color: '#bef5d8'},
    {id:3, tasksNumber: '4', icon: 'mental-health.png', text: 'Mental Health', color: '#bea6f5'},
    {id:4, tasksNumber: '13', icon: 'other.png', text: 'Others', color: '#bcbcbc'},
]
const folder = 'Images/'

function generateDivs(){
    const container = document.getElementById("mainContainer")
    container.innerHTML = ""

    divItems.forEach(item => {
        item.tasksNumber = tasksByCategory[item.text]?.length || 0
        const itemDiv = document.createElement('div')

        itemDiv.dataset.category = item.text
        itemDiv.classList.add("categoryCard")

        const img = document.createElement('img')
        img.src = folder + item.icon
        img.width = 35

        const textSpan = document.createElement('span')
        textSpan.textContent = item.text

        const textP = document.createElement('p')
        textP.textContent = item.tasksNumber

        textP.style.fontWeight = 'bolder'

        textSpan.style.fontSize = '20px'
        textSpan.style.fontWeight = 'lighter'

        textP.appendChild(textSpan)
        
        itemDiv.appendChild(img)
        itemDiv.appendChild(textP)

        itemDiv.style.backgroundColor = item.color
        itemDiv.style.width = '180px'
        itemDiv.style.height = '110px'
        itemDiv.style.marginRight = '5px'
        itemDiv.style.padding = '12px'
        itemDiv.style.boxSizing = 'border-box'
        itemDiv.style.borderRadius = '10px'

        itemDiv.addEventListener('click', () => {
            selectedCategory = item.text
            setActiveCard(itemDiv)
            renderTasksForCategory(selectedCategory)
        })

        container.appendChild(itemDiv)
    })
}

function renderTasksForCategory(category){
    const output = document.getElementById('mmm')
    output.innerHTML = ""

    const title = document.getElementById('selectedCategoryTitle')
    title.textContent = category

    const tasks = tasksByCategory[category]

    if(!tasks || tasks.length === 0){
        output.innerHTML = `<p>No tasks for ${category}<p/>`
        return
    }

    tasks.forEach(task => {
        const taskRow = document.createElement('div')
        taskRow.classList.add('taskRow')

        const checkBox = document.createElement('input')
        checkBox.type = 'checkbox'

        const textContainer = document.createElement('div')
        textContainer.classList.add('taskText')

        const title = document.createElement('div')
        title.classList.add('taskTitle')
        title.textContent = task.title

        const startTime = formatTime(task.startHour, task.startMinute)
        const durationText = formatDuration(task.duration)

        const time = document.createElement('div')
        time.classList.add('taskTime')
        time.textContent = `${startTime} - ${durationText}`

        textContainer.appendChild(title)
        textContainer.appendChild(time)

        checkBox.addEventListener('change', () => {
            taskRow.classList.toggle('completed', checkBox.checked)
        })

        taskRow.appendChild(checkBox)
        taskRow.appendChild(textContainer)

        output.appendChild(taskRow)
    })
}

function setActiveCard(activeDiv){
    document.querySelectorAll('.categoryCard').forEach(card => {
        card.classList.remove('active')
    })

    activeDiv.classList.add('active')
}

divItems.forEach(item => {
    item.tasksNumber = tasksByCategory[item.text]?.length || 0
})

function formatTime(hour, minute){
    return  `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

function formatDuration(duration){
    const hours = Math.floor(duration / 60)
    const minutes = duration % 60

    if(hours > 0 && minutes > 0){
        return `${hours}h ${minutes}m`
    }
    if(hours > 0){
        return `${hours}h`
    }
    return `${minutes}m`
}

generateDivs()

// Menu

let startX = null
let startY = null
const swipeThreshold = 90

document.addEventListener('touchstart', e => {
    if(e.target.closest('#dateScroller') || e.target.closest('.event')) return

    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
}, { passive: true })

document.addEventListener('touchend', e => {
    if(startX === null || startY === null) return

    const endX = e.changedTouches[0].clientX
    const endY = e.changedTouches[0].clientY

    const deltaX = endX - startX
    const deltaY = endY - startY

    startX = null
    startY = null

    if(Math.abs(deltaY) > Math.abs(deltaX)) return

    if(Math.abs(deltaX) < swipeThreshold) return

    const page = document.querySelector('.page')
    if(!page) return

    const currentPage = page.dataset.page

    if(deltaX < 0 && currentPage === 'home'){
        window.location.href = 'calender.html'
    }

    if(deltaX > 0 && currentPage === 'calender'){
        window.location.href = 'index.html'
    }
})

const page = document.querySelector('.page')
const currentPage = page?.dataset.page

document.querySelectorAll('.nav-icon').forEach(icon => {
    if(icon.dataset.target === currentPage){
        icon.classList.add('active')
    }
})

document.querySelectorAll('.nav-icon').forEach(icon => {
    icon.addEventListener('click', () => {
        if(icon.dataset.target === 'home'){
            window.location.href = 'index.html'
        }
        if(icon.dataset.target === 'calender'){
            window.location.href = 'calender.html'
        }
    })
})

// function openNav(){
//     document.getElementById("Nav").style.height = "100%"
// }

// function closeNav(){
//     document.getElementById("Nav").style.height = "0%"
// }