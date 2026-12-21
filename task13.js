let form = {name: "hithu", email:" ", phone: "076543219", address:"karithevu"};
let required = ["name", "email", "phone", "address"];
let missing = [];

for (let i=0; i< required.length; i++){
    let field = required [i];
    let value = form [field];

    if (value === undefined || value === null || value.trim()===""){
        missing.push(field);
    }
}

if (missing.length > 0){
    console.log("please fill: " + missing.join(","));
}else {
    console.log("form is valid!");
}