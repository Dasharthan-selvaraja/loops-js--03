let files = [
    {name: "photo.jpg", sizeMB: 2.4},
    {name: "video.mp4",sizeMB: 48},
    {name: "ivoice.pdf",sizeMB: 0.8},
];

let maxMb = 5;

for (let i =0; i < files.length; i++){
    if (files[i].sizeMB > maxMb){
        console.log(files[i].name + "rejected to big");
    }else {
        console.log(files[i].name + "accepted");
    }
}