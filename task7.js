let employees = [
    {name: "kaml",salary:60000, active: true},
    {name: "nimal",salary:45000,active:false},
    {name: "gobi",salary:55000,active:true},
];

let toatExpense = 0; 

for (let i =0; i < employees.length; i++){
    let emp = employees[i];

    if(emp.active === false){
        console.log(emp.name + " is inactive");
        continue;
    }

    toatExpense = toatExpense + emp.salary;
    console.log("paid "+ emp.name + ": Rs." + emp.salary);
}

console.log("total expense: rs." + toatExpense);