export const SNAKE_COLS=24,SNAKE_ROWS=16;
export const SNAKE_MODES={classic:'Classic',wrap:'Wrap',maze:'Maze'};
export function mazeWalls(mode){return mode==='maze'?[...Array.from({length:6},(_,i)=>({x:9+i,y:4})),...Array.from({length:6},(_,i)=>({x:9+i,y:12}))]:[]}
export function nextFood(snake,random=Math.random,walls=[]){
 const occupied=new Set([...snake,...walls].map(p=>p.y*SNAKE_COLS+p.x)),free=[];
 for(let i=0;i<SNAKE_COLS*SNAKE_ROWS;i++)if(!occupied.has(i))free.push(i);
 if(!free.length)return null;const pick=free[Math.min(free.length-1,Math.floor(random()*free.length))];return{x:pick%SNAKE_COLS,y:Math.floor(pick/SNAKE_COLS)};
}
export function newSnake(mode='classic'){return{snake:[{x:6,y:8},{x:5,y:8},{x:4,y:8}],food:{x:13,y:8},walls:mazeWalls(mode),mode,score:0,status:'ready',direction:{x:1,y:0}}}
export function advanceSnake(state,direction,random=Math.random){
 if(state.status!=='playing')return state;
 let head={x:state.snake[0].x+direction.x,y:state.snake[0].y+direction.y};
 if(state.mode==='wrap')head={x:(head.x+SNAKE_COLS)%SNAKE_COLS,y:(head.y+SNAKE_ROWS)%SNAKE_ROWS};
 const eating=head.x===state.food?.x&&head.y===state.food?.y,body=eating?state.snake:state.snake.slice(0,-1);
 if(head.x<0||head.x>=SNAKE_COLS||head.y<0||head.y>=SNAKE_ROWS||[...body,...(state.walls||[])].some(p=>p.x===head.x&&p.y===head.y))return{...state,status:'over'};
 const snake=[head,...state.snake];if(!eating)snake.pop();
 const food=eating?nextFood(snake,random,state.walls):state.food;
 return{...state,snake,food,direction,score:state.score+(eating?1:0),status:food?'playing':'won'};
}
