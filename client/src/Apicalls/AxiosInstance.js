import axios from "axios";

let baseUrl = window.location.hostname === "localhost" ? "http://localhost:3000" : "";

console.log(baseUrl);


export const axiosInstance = axios.create({
    baseURL: baseUrl,
    headers: {
        "Content-Type": "application/json",
       
    },

    withCredentials : true
});