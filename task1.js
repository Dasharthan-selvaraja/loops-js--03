let correctPassword = "1234";
let password;
let attempts = 1;

do {
    password = 1234;

    if (password == correctPassword) {
        console.log("Login Successful");
    }
    else {
        attempts++;
        console.log("Wrong Password");
    }

} while (password != correctPassword && attempts < 3);

if (attempts == 3 && password != correctPassword) {
    console.log("Account Locked");
}

console.log("Attempts Used:", attempts);
