var marks = [];
for(let i = 10; i > 0; i--)
    marks.push( Math.floor(Math.random() * 10) );

console.log(marks);


sum = marks.reduce((acc, num) => acc + num, 0);

avg = sum / marks.length;

console.log(avg)

max = Math.max(...marks);
min = Math.min(...marks);

console.log(max, min)

/* Я вкурсе, что вероятнее всего нужно было это делать через for(), но я чет забыл по этому напишу в комментариях,
чтобы во первых доказать, что я понимаю что я делаю и одновременно "выпендриться" тем что знаю методы :D */


/* let sum = 0

for(let i = 0; i < marks.length; i++) {
    sum += marks[i]
}
avg = sum / marks.length


let max = marks[0];
let min = marks[0];
for(let i = 0; i < marks.length; i++) {
    if(marks[i] > max) {
        max = marks[i];    
    }
}
 
for(let i = 0; i < marks.length; i++) {
    if(marks[i] < min) {
        min = marks[i];
    }
} 
    */




/* Прикрепляю вывод:

    PS C:\vscode> node "c:\vscode\JS-practice\cycl.js"
[
  7, 0, 8, 4, 8,
  1, 1, 3, 6, 2
]
4
8 0 */