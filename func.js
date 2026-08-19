'use strict';

 function sumA(a, b) {
    a ||= 2;
    if(b === undefined) {
        b = 10;
    }
    return a + b;
}

function sumB(a, b = 10) { // default: a = undefined, b = 10;
    return a + b;
}

function sumC(a, b = 1) {
    let sum = 0;
    for(let index = 0; index < arguments.length; index++) {
        sum += arguments[index];

        
    }
    console.log(arguments);
        console.log(a, b)
        return sum;
}

function sumD(a, b = 1, ...args) {
    let sum = a + b;
    for(let param of args) {
        sum += param;
        
    }
    console.log(args)
    return sum
}



function sumG(baseValue) {
    var base = baseValue;
    return function(a) {
        return base + a;
    }
}


function makeGenerator() {
    var index = 0;
    return function() {
        return index++;
    }
}

let gen1 = makeGenerator()
let gen2 = makeGenerator()

console.log('____________')
for(let i = 0; i < 10; i++)
    console.log(gen1());



let arr = [3, 4, 5, 2, 1, 5, 6],
    arr2 = arr.filter(_=>true);
arr2.sort(); 

arr2 = arr.filter(_=>true);
arr2.sort((a,b) => a + b ? 1 : (a < b ? -1 : 0));

// this == window

arr2 = arr.filter(_=>true);
arr2.sort((a,b) => {

});