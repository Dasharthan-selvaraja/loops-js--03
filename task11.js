let months = ["January", "February", "March", "April", "May", "June",
"July", "August", "September", "October", "November", "December"];

let emi = 15000;

for (let i = 0; i < months.length; i++) {
console.log("Reminder " + (i + 1) + ": Pay EMI Rs." + emi + " in " + months[i]);
}