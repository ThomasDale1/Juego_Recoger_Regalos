const canvas = document.querySelector('#game')
const game = canvas.getContext('2d')

const btnUp = document.querySelector('#up')
const btnLeft = document.querySelector('#left')
const btnRight = document.querySelector('#right')
const btnDown = document.querySelector('#down')

const spanLives = document.querySelector('#lives')
const spanTime = document.querySelector('#time')
const spanRecord = document.querySelector('#record')
const pResult = document.querySelector('#result')
const divFinal = document.querySelector('#final')

const divLevel = document.querySelector('#level')
const levelMessage = document.querySelector('#levelMessage')

window.addEventListener('load', setCanvasSize)
window.addEventListener('resize', setCanvasSize)

let canvasSize
let elementSize
let level = 0
let lives = 3

let timeStart
let timePlayer
let timeInterval

const playerPosition = {
    x: undefined,
    y: undefined
}
const giftPosition = {
    x: undefined,
    y: undefined
}
let bombsPosition = []

function gameWin(){
    console.log('Terminaste')
    clearInterval(timeInterval)

    let recordTime = localStorage.getItem('record')

    if(recordTime){
        if(timePlayer < recordTime){
            recordTime = timePlayer
            pResult.innerHTML = 'Superaste el Record'
        }else{
            pResult.innerHTML = 'Lo siento, no superaste el Record'
        }
    }else{
        recordTime = timePlayer
        pResult.innerHTML = 'Primer Record'
    }

    localStorage.setItem('record', recordTime)
    console.log({recordTime})
    showRecord()

    divFinal.style.display = 'block'
}

function showLives(){
    const heartsList = Array(lives).fill(emojis['HEART'])

    spanLives.innerHTML = ''

    heartsList.forEach(heart => {
        spanLives.innerHTML += heart
    })
}

function showTime(){
    timePlayer = Date.now() - timeStart
    spanTime.innerHTML = timePlayer
}

function showRecord(){
    spanRecord.innerHTML = localStorage.getItem('record')
}

function hideLevelMessage(){
    divLevel.style.opacity = '0'
}

function startGame(){
    game.font = elementSize + 'px Verdana'

    showLives()

    if(!maps[level]){
        gameWin()
        return
    }
    
    if(!timeStart){
        timeStart = Date.now()
        timeInterval = setInterval(showTime, 100)
        showRecord()
    }

    const mapRows = maps[level].trim().split('\n')
    const mapRowCols = mapRows.map(row => row.trim().split(''))

    game.clearRect(0,0,canvasSize,canvasSize)
    bombsPosition = []

    mapRowCols.forEach((y, yIndex) => {
        y.forEach((x, xIndex) => {
            const emoji = emojis[x]
            if (x == 'O'){
                if(!playerPosition.x && !playerPosition.y){
                    playerPosition.x = (canvasSize/10.5) * xIndex
                    playerPosition.y = (canvasSize/10.5) * (yIndex + 1)
                }
            }else if(x == 'I'){
                giftPosition.x = (canvasSize/10.5) * xIndex
                giftPosition.y = (canvasSize/10.5) * (yIndex + 1)
            }else if(x == 'X'){
                bombsPosition.push({
                    x: (canvasSize/10.5) * xIndex,
                    y: (canvasSize/10.5) * (yIndex + 1)
                })
            }
            game.fillText(emoji, (canvasSize/10.5) * xIndex, (canvasSize/10.5) * (yIndex + 1))
        });
    });

    renderPlayer()
}

function nextLevel(){
    level++
    levelMessage.innerHTML = 'Level ' + (level + 1) + '/' + maps.length
    divLevel.style.opacity = '0.5'
    setTimeout(hideLevelMessage, 1500)
    startGame()
}

function repeatLevel(){
    playerPosition.x = undefined
    playerPosition.y = undefined
    lives --
    if(lives <= 0){
        level = 0
        lives = 3
        timeStart = undefined
        levelMessage.innerHTML = 'Game Over'
        divLevel.style.opacity = '0.5'
        setTimeout(hideLevelMessage, 1500)
    }
    startGame()
}

function restartGame(){
    playerPosition.x = undefined
    playerPosition.y = undefined
    level = 0
    lives = 3
    timeStart = undefined
    divFinal.style.display = 'none'
    startGame()
}

function renderPlayer(){
    const giftCollisionX = Math.abs(playerPosition.x.toFixed(3) - giftPosition.x.toFixed(3)) < elementSize / 2
    const giftCollisionY = Math.abs(playerPosition.y.toFixed(3) - giftPosition.y.toFixed(3)) < elementSize / 2

    const bombCollision = bombsPosition.find(item => {
        return (item.x.toFixed(2) == playerPosition.x.toFixed(2) && item.y.toFixed(2) == playerPosition.y.toFixed(2))
    })

    if(giftCollisionX && giftCollisionY){
        nextLevel()
    }
    if(bombCollision){
        repeatLevel()
    }

    game.fillText(emojis['PLAYER'], playerPosition.x, playerPosition.y)
}

function setCanvasSize(){
    if(window.innerHeight > window.innerWidth){
        canvasSize = window.innerWidth * 0.9
    }else{
        canvasSize = window.innerHeight * 0.8
    }
    canvasSize = Number(canvasSize.toFixed(0))

    canvas.setAttribute('width', canvasSize)
    canvas.setAttribute('height', canvasSize)

    elementSize = (canvasSize / 10)

    playerPosition.x = undefined
    playerPosition.y = undefined

    startGame()
}

window.addEventListener('keydown', moveByKeys)
btnUp.addEventListener('click', moveUp)
btnLeft.addEventListener('click', moveLeft)
btnRight.addEventListener('click', moveRight)
btnDown.addEventListener('click', moveDown)

function moveByKeys(event){
    if(event.key == 'ArrowUp') moveUp()
    else if(event.key == 'ArrowLeft') moveLeft()
    else if(event.key == 'ArrowRight') moveRight()
    else if(event.key == 'ArrowDown') moveDown()
}
function moveUp(){
    if(playerPosition.y <= elementSize){
        console.log('OUT');
    }else{
        playerPosition.y -= canvasSize/10.5
    }
    startGame()
}
function moveLeft(){
    if(playerPosition.x <= elementSize / 2){
        console.log('OUT')
    }else{
        playerPosition.x -= canvasSize/10.5
    }
    startGame()
}
function moveRight(){
    if(playerPosition.x >= canvasSize - elementSize * 2){
        console.log('OUT')
    }else{
        playerPosition.x += canvasSize/10.5
    }
    startGame()
}
function moveDown(){
    if(playerPosition.y >= canvasSize - elementSize){
        console.log('OUT');
    }else{
        playerPosition.y += canvasSize/10.5
    }
    startGame()
}