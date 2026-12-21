let marks =[75,32,88,41,39,55,28];
let pass =0;
let fail =0;
let highest = marks[0];
let lowest = marks[0];

for (let i=0; i<marks.length;i++){
    if(marks[i]>=40){
        pass++
    }else{
        fail++
    }

    if(marks[i]> highest)highest=marks[i];
    if(marks[i]< lowest)lowest=marks[i];

}

console.log(" pass: " + pass + " fail: " + fail );
console.log(" highest: " + highest + " lowest: " + lowest);