// Automatically updates the date

const today = new Date()
const options = {day: 'numeric', month: 'short'}
const formattedDate = new Intl.DateTimeFormat(undefined, options).format(today)
document.getElementById("currentDate").textContent = formattedDate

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

// Calendar dates

let selectedDate
let minDate
let maxDate
let track
let alreadyLoading = false

let events = JSON.parse(localStorage.getItem("events")) || {}

function initializeCalendar(){
    track = document.getElementById('dateTrack')

    let today = new Date()
    selectedDate = new Date(today)

    minDate = new Date(selectedDate)
    minDate.setDate(minDate.getDate() - 30)

    maxDate = new Date(selectedDate)
    maxDate.setDate(maxDate.getDate() + 30)

    track.innerHTML = ''

    renderDateRange(minDate, maxDate, "append")

    scrollToDate(selectedDate)
    attachScrollListener()

}

function renderDateRange(startDate, endDate, mode = "append"){
    let currentDate = new Date(startDate)
    const fragment = document.createDocumentFragment()

    while(currentDate <= endDate){
        let dateCard = createDateCard(new Date(currentDate))

        if(mode === "append"){
            fragment.appendChild(dateCard)
        }
        else{
            fragment.prepend(dateCard)
        }

        currentDate.setDate(currentDate.getDate() + 1)
    }

    if(mode === "append"){
        track.appendChild(fragment)
    }
    else{
        track.prepend(fragment)
    }
}

function createDateCard(date){
    const dateCard = document.createElement('div')
    dateCard.classList.add('dateCard')

    const header = document.createElement('header')

    dateCard.dataset.date = date.toISOString().split('T')[0]

    let dayName = document.createElement('span')
    dayName.classList.add('dayName')
    dayName.textContent = `${date.toLocaleDateString('en-US', {weekday: 'short'})}`

    let dayNumber = document.createElement('span')
    dayNumber.classList.add('dayNumber')
    dayNumber.textContent = `${date.getDate()}`

    header.append(dayName)
    header.append(dayNumber)

    if(date.toDateString() === selectedDate.toDateString()){
        dateCard.classList.add('active')
    }
    
    dateCard.addEventListener('click', () => {
        const activeElement = document.querySelector('.active')
        if(activeElement){
            activeElement.classList.remove('active')
        }

        selectedDate = new Date(dateCard.dataset.date)
        dateCard.classList.add('active')
        renderDay(selectedDate)
    })

    dateCard.append(header)

    return dateCard
}

function attachScrollListener(){
    track.addEventListener('scroll', () => {
        if(nearRightEdge()){
            loadMoreFutureDates()
        }
        if(nearLeftEdge()){
            loadMorePastDates()
        }
    })
}

function loadMoreFutureDates(){
    if(alreadyLoading) return
    alreadyLoading = true

    let newStartDate = new Date(maxDate)
    newStartDate.setDate(maxDate.getDate() + 1 )

    let newEndDate = new Date(maxDate)
    newEndDate.setDate(maxDate.getDate() + 14)

    renderDateRange(newStartDate, newEndDate, "append")

    maxDate = newEndDate
    alreadyLoading = false
}

function loadMorePastDates(){
    if(alreadyLoading) return
    alreadyLoading = true

    let previousScrollWidth = track.scrollWidth

    let newStartDate = new Date(minDate)
    newStartDate.setDate(minDate.getDate() - 14)

    let newEndDate = new Date(minDate)
    newEndDate.setDate(minDate.getDate() - 1)

    renderDateRange(newStartDate, newEndDate, "prepend")

    minDate = newStartDate

    let newScrollWidth = track.scrollWidth
    track.scrollLeft += (newScrollWidth - previousScrollWidth)

    alreadyLoading = false
}

function nearRightEdge(){
    return track.scrollLeft + track.clientWidth >= track.scrollWidth - 50
}

function nearLeftEdge(){
    return track.scrollLeft <= 50
} 

function scrollToDate(date){
    const iso = date.toISOString().split('T')[0]
    const element =  document.querySelector(`[data-date="${iso}"]`)
    
    if(element){
        element.scrollIntoView({
            behavior: 'smooth',
            inline: 'center'
        })
    }
}

// Time slots for each dateCard

function initializeDayView(){
    let dayView = document.createElement('div')
    dayView.id = 'dayView'

    let timeColumn = document.createElement('div')
    timeColumn.id = 'timeColumn'
    timeColumn.classList.add('timeColumn')

    let eventsContainer = document.createElement('div')
    eventsContainer.id = 'eventsContainer'
    eventsContainer.classList.add('eventsContainer')
    eventsContainer.style.position = 'relative'

    dayView.append(timeColumn)
    dayView.append(eventsContainer)

    const dayViewContainer = document.getElementById('dayViewContainer')
    dayViewContainer.append(dayView)

    generateTimeAxis()
    renderDay(selectedDate)
}

function generateTimeAxis(){
    
    let startHour = 0
    let endHour = 23
    let hourHeight = 60

    const timeColumn = document.getElementById('timeColumn')
    const eventsContainer = document.getElementById('eventsContainer')

    timeColumn.innerHTML = ''

    for(let hour = startHour; hour <= endHour; hour++){
        const timeLabel = document.createElement('div')
        timeLabel.className = 'timeLabel'

        const formattedHour = String(hour).padStart(2, '0') + ':00'

        timeLabel.textContent = formattedHour

        timeLabel.style.height = `${hourHeight}px`
        timeLabel.style.boxSizing = 'border-box'

        timeColumn.appendChild(timeLabel)
    }

    const totalHours = (endHour - startHour + 1)
    const totalHeight = totalHours * hourHeight

    eventsContainer.style.height = `${totalHeight}px`
}

function renderDay(date){
    const eventsContainer = document.getElementById('eventsContainer')
    eventsContainer.innerHTML = ''

    const iso = date.toISOString().slice(0, 10)

    const dayEvents = events[iso] || []

    dayEvents.forEach((event, index) => {
        const startMinutes = event.startHour * 60 + event.startMinute
        const height = event.duration
        const formattedDuration = formatDuration(event.duration)

        const wrapper = document.createElement('div')
        wrapper.classList.add('eventWrapper')
        wrapper.style.position = 'absolute'
        wrapper.style.top = `${startMinutes}px`
        wrapper.style.left = '10px'
        wrapper.style.right = '10px'
        wrapper.style.height = `${height}px`
        wrapper.style.overflow = 'hidden'        

        const deleteBackground = document.createElement('div')
        deleteBackground.classList.add('deleteBackground')
        deleteBackground.innerHTML = `<img src="Images/trash.png" class="deleteIcon" alt="Delete">`
        deleteBackground.style.position = 'absolute'
        deleteBackground.style.right = '0'
        deleteBackground.style.top = '0'
        deleteBackground.style.bottom = '0'
        deleteBackground.style.width = '100px'
        deleteBackground.style.background = 'red'
        deleteBackground.style.color = 'white'
        deleteBackground.style.display = 'flex'
        deleteBackground.style.alignItems = 'center'
        deleteBackground.style.justifyContent = 'center'

        const eventElement = document.createElement('div')
        eventElement.classList.add('event')
        eventElement.style.position = 'absolute'
        eventElement.style.top = '0'
        eventElement.style.left = '0'
        eventElement.style.right = '0'
        eventElement.style.bottom = '0'
        eventElement.style.backgroundColor = event.color
        eventElement.style.borderLeft = `4px solid ${event.borderColor}`
        eventElement.style.padding = '8px'

        if(height <= 60){
            eventElement.classList.add('eventContentSmall')
        } else if(height <= 60){
            eventElement.style.fontSize = '11px'
            eventElement.style.lineHeight = '1.2'
            eventElement.style.padding = '3px 4px'
        }

        eventElement.innerHTML = `
        <div class="eventTitle">${event.title}</div>
        <div>${String(event.startHour).padStart(2, '0')}:${String(event.startMinute).padStart(2, '0')}</div>
        <div>${formattedDuration}</div>`

        wrapper.appendChild(deleteBackground)
        wrapper.appendChild(eventElement)
        eventsContainer.appendChild(wrapper)

        attachSwipe(eventElement, event, iso)
    })
}

initializeCalendar()
initializeDayView()

// Modal for add event button


let fab = document.getElementById('fab')
let modalBackdrop = document.getElementById('modalBackdrop')
let bottomSheet = document.getElementById('bottomSheet')

let isModalOpen = false

fab.addEventListener('click', onFabClick)
modalBackdrop.addEventListener('click', onBackDropClick)

function onFabClick(){
    if(isModalOpen){
        closeModal()
    }
    else{
        openModal()
    }
}

function onBackDropClick(){
    closeModal()
}

function openModal(){
    modalBackdrop.classList.add('active')
    bottomSheet.classList.add('active')
    isModalOpen = true
    fab.textContent = '-'
}

function closeModal(){
    modalBackdrop.classList.remove('active')
    bottomSheet.classList.remove('active')
    isModalOpen = false
    fab.textContent = '+'
}

// To-Do button functiontality

let category = [
    {cat: "Health", color: '#b4e3f4', borderColor: '#2196f3'},
    {cat: "Work", color: '#bef5d8', borderColor: '#44d788'},
    {cat: "Mental Health", color: '#bea6f5', borderColor: '#855aea'},
    {cat: "Others", color: '#bcbcbc', borderColor: '#161616'}
]

function formatDuration(durationInMinutes){
    const hours = Math.floor(durationInMinutes / 60)
    const minutes = durationInMinutes % 60

    if(hours > 0 && minutes > 0){
        return hours + "h" + minutes + "m"
    }
    if(hours > 0 && minutes == 0){
        return hours + "h"
    }
    if(hours == 0){
        return minutes + "m"
    }
}

function addTask(){
    let taskInput =  document.getElementById('task')
    let timeInput = document.getElementById('taskTime')
    let durationInput = document.getElementById('durationInput')
    let categorySelect = document.getElementById('category')

    let selectedCategory = categorySelect.value

    let categoryObject = category.find(c => c.cat === selectedCategory)
    let eventColor = categoryObject ? categoryObject.color : '#e3f2fd'
    let eventBorderColor = categoryObject ? categoryObject.borderColor : '#90caf9'

    let title = taskInput.value.trim()
    if(title === "") return

    if(!timeInput.value) return


    const timeParts = timeInput.value.split(':').map(Number)
    if(timeParts.length < 2) return
    let [hour, minute] = timeParts

    let duration = Number(durationInput.value) || 60

    const iso = selectedDate.toISOString().slice(0, 10)

    if(!events[iso]){
        events[iso] = []
    }

    events[iso].push({
        title: title,
        startHour: hour,
        startMinute: minute,
        duration: duration,
        category: selectedCategory,
        color: eventColor,
        borderColor: eventBorderColor
    })

    localStorage.setItem("events", JSON.stringify(events))

    closeModal()
    renderDay(selectedDate)
}

function deleteTask(eventData, isoDate){
    const dayEvents = events[isoDate] || []

    const index = dayEvents.indexOf(eventData)

    if(index > -1){
        dayEvents.splice(index, 1)
    }

    events[isoDate] = dayEvents

    localStorage.setItem('events', JSON.stringify(events))

    renderDay(new Date(isoDate))
}

function attachSwipe(element, eventData, isoDate){
    let startX, currentX, deltaX
    let isDragging = false
    const deleteThreshold = 80
    const maxDeleteWidth = 100
    const wrapper = element.parentElement
    const deleteBg = wrapper.querySelector('.deleteBackground')

    function handleStart(e){
        isDragging = true
        startX = e.touches ? e.touches[0].clientX : e.clientX
        element.style.transition = 'none'
        deleteBg.style.transition = 'opacity 0.2s ease'
    }

    function handleMove(e){
        if(!isDragging) return
        currentX = e.touches ? e.touches[0].clientX : e.clientX
        deltaX = currentX - startX

        if(deltaX < 0){
            if(deltaX < -maxDeleteWidth) deltaX = -maxDeleteWidth
            element.style.transform = `translateX(${deltaX}px)`
            deleteBg.style.opacity = Math.min(1, Math.abs(deltaX) / maxDeleteWidth)
        }
    }

    function handleEnd(){
        isDragging = false
        element.style.transition = 'transform 0.2s ease'

        if(Math.abs(deltaX) > deleteThreshold){
            element.style.transform = `translateX(-${maxDeleteWidth}px)`
            deleteTask(eventData, isoDate)
        } else {
            element.style.transform = 'translateX(0)'
            deleteBg.style.opacity = 0
        }
    }

    element.addEventListener('touchstart', handleStart)
    element.addEventListener('touchmove', handleMove)
    element.addEventListener('touchend', handleEnd)

    element.addEventListener('mousedown', handleStart)
    element.addEventListener('mousemove', handleMove)
    element.addEventListener('mouseup', handleEnd)
}

document.getElementById('addTaskBtn').addEventListener('click', addTask)