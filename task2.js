let amount;
let balance = 50000;


while (balance > 0 ){

    amount =500;

    if(balance >= amount){
        balance = balance-amount;

        console.log("amount rs " + amount);
        console.log("blance rs " + balance);
    }
    else{
        console.log("invalid account")
    }
}