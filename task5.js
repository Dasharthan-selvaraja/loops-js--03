let total = 0 ;
let passCount = 0 ;
let marks = [75,85,45,35,55,65,84,65,85,55]  ;
for(s=1; s < marks.length; s++){
  
    total = total + marks[s];

    if(marks >= 40 ){
        passCount++

    }

}
let average =total /10;
console.log("total: " + total);
console.log("average: " + average);
console.log ("passed: " + passCount);

