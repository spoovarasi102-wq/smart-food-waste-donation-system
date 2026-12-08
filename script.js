function donateFood() {
    document.getElementById("donationForm").style.display = "block";
}

function registerNGO() {
    document.getElementById("ngoForm").style.display = "block";
}

document.addEventListener("DOMContentLoaded", function () {

    const foodForm = document.getElementById("foodForm");
    const ngoForm = document.getElementById("registrationForm");

    let donationCount = 0;
    let requestCount = 0;

    // Display saved food donations
    async function loadDonations() {
    try {
        const response = await fetch("/api/donations");
        if (!response.ok) throw new Error("Could not load donations");

        const donations = await response.json();

        const foodList = document.getElementById("foodList");
        foodList.innerHTML = "";

        donationCount = donations.length;
        document.getElementById("totalDonations").textContent = donationCount;
        const totalPlates = donations.reduce(function (total, food) {
    return total + (parseInt(food.quantity) || 0);
}, 0);

document.getElementById("totalPlates").textContent = totalPlates;
const availableCount = donations.filter(function (food) {
    return food.status !== "Reserved";
}).length;

document.getElementById("availableCount").textContent = availableCount;
const reservedCount = donations.filter(function (food) {
    return food.status === "Reserved";
}).length;

document.getElementById("reservedCount").textContent = reservedCount;

        donations.forEach(function (food) {
            const card = document.createElement("div");
            card.className = "food-card";

            const title = document.createElement("h3");
            title.className = "food-title";
            title.textContent = food.food_name;

            const details = document.createElement("p");
            details.className = "food-details";
            details.textContent =
                "Donor: " + food.donor_name +
                " | Quantity: " + food.quantity +
                " | Type: " + food.food_type +
                " | Location: " + food.pickup_location +
                " | Contact: " + food.contact_number +
                " | Prepared: " + food.preparation_date +
                " | Status: " + (food.status || "Available");

            const button = document.createElement("button");

            const isReserved = food.status === "Reserved";

            button.textContent = isReserved ? "Food Reserved" : "Request Food";
            button.disabled = isReserved;

            if (!isReserved) {
                button.addEventListener("click", async function () {

                    const ngoName = prompt("Enter your NGO name:");

                    if (!ngoName) {
                        return;
                    }

                    try {
                        const response = await fetch("/api/requests", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                donationId: food.id,
                                ngoName: ngoName
                            })
                        });

                        const result = await response.json();

                        if (!response.ok) {
                            throw new Error(result.message || "Request failed");
                        }

                        requestCount++;
                        document.getElementById("totalRequests").textContent = requestCount;

                        const requestList = document.getElementById("requestList");

                        if (requestCount === 1) {
                            requestList.innerHTML = "";
                        }

                        const request = document.createElement("p");
                        request.textContent = "Food request by " + ngoName +
                            " for: " + food.food_name;

                        requestList.appendChild(request);

                        alert("Food request saved successfully!");
                        await loadRequests();

                    } catch (error) {
                        alert(error.message);
                    }
                });
            }

            card.appendChild(title);
            card.appendChild(details);
            card.appendChild(button);
            foodList.appendChild(card);
        });

    } catch (error) {
        console.error("Donation loading error:", error);
    }
}
   // Load registered NGOs
async function loadNGOs() {
    try {
        const response = await fetch("/api/ngos");

        if (!response.ok) {
            throw new Error("Could not load NGOs");
        }

        const ngos = await response.json();

        document.getElementById("totalNGOs").textContent = ngos.length;

        const ngoList = document.getElementById("ngoList");
        ngoList.innerHTML = "";

        if (ngos.length === 0) {
            ngoList.innerHTML = "<p>No NGOs registered yet.</p>";
        }

        ngos.forEach(function (item) {
            const ngoCard = document.createElement("div");
            const details = document.createElement("p");

            details.textContent =
                "NGO: " + item.ngo_name +
                " | Contact Person: " + item.contact_person +
                " | Phone: " + item.phone +
                " | Status: " + item.status;

            ngoCard.appendChild(details);

            if (item.status === "Pending") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", function () {
                    updateNGOStatus(item.id, "Approved");
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";

                rejectButton.addEventListener("click", function () {
                    updateNGOStatus(item.id, "Rejected");
                });

                ngoCard.appendChild(approveButton);
                ngoCard.appendChild(rejectButton);
            }

            ngoList.appendChild(ngoCard);
        });

    } catch (error) {
        console.error("NGO loading error:", error);
    }
}
// Load saved food requests
async function loadRequests() {
    try {
        const response = await fetch("/api/requests");

        if (!response.ok) {
            throw new Error("Could not load requests");
        }

        const requests = await response.json();

        requestCount = requests.length;
        document.getElementById("totalRequests").textContent = requestCount;

        const requestList = document.getElementById("requestList");
        requestList.innerHTML = "";

        if (requests.length === 0) {
            requestList.innerHTML = "<p>No food requests yet.</p>";
        }

        requests.forEach(function (item) {
            const requestCard = document.createElement("div");
            const details = document.createElement("p");

            details.textContent =
                "NGO: " + item.ngo_name +
                " | Donation ID: " + item.donation_id +
                " | Status: " + item.status;

            requestCard.appendChild(details);

            if (item.status === "Pending") {
                const acceptButton = document.createElement("button");
                acceptButton.textContent = "Accept";

                acceptButton.addEventListener("click", function () {
                    updateRequestStatus(item.id, "Accepted");
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";

                rejectButton.addEventListener("click", function () {
                    updateRequestStatus(item.id, "Rejected");
                });

                requestCard.appendChild(acceptButton);
                requestCard.appendChild(rejectButton);
            }

            requestList.appendChild(requestCard);
        });

    } catch (error) {
        console.error("Request loading error:", error);
    }
}


// Load registered NGOs
async function loadNGOs() {
    try {
        const response = await fetch("/api/ngos");

        if (!response.ok) {
            throw new Error("Could not load NGOs");
        }

        const ngos = await response.json();

        document.getElementById("totalNGOs").textContent = ngos.length;

        const ngoList = document.getElementById("ngoList");
        ngoList.innerHTML = "";

        if (ngos.length === 0) {
            ngoList.innerHTML = "<p>No NGOs registered yet.</p>";
        }

        ngos.forEach(function (item) {
            const ngoCard = document.createElement("div");
            const details = document.createElement("p");

            details.textContent =
                "NGO: " + item.ngo_name +
                " | Contact Person: " + item.contact_person +
                " | Phone: " + item.phone +
                " | Status: " + item.status;

            ngoCard.appendChild(details);

            if (item.status === "Pending") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", function () {
                    updateNGOStatus(item.id, "Approved");
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";

                rejectButton.addEventListener("click", function () {
                    updateNGOStatus(item.id, "Rejected");
                });

                ngoCard.appendChild(approveButton);
                ngoCard.appendChild(rejectButton);
            }

            ngoList.appendChild(ngoCard);
        });

    } catch (error) {
        console.error("NGO loading error:", error);
    }
}


// Update NGO registration status
async function updateNGOStatus(ngoId, status) {
    try {
        const response = await fetch("/api/ngos/" + ngoId, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not update NGO status");
        }

        alert("NGO " + status + " successfully!");

        await loadNGOs();

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// Update request status
async function updateRequestStatus(requestId, status) {
    try {
        const response = await fetch("/api/requests/" + requestId, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not update request");
        }

        alert("Request " + status + " successfully!");

        await loadRequests();
        await loadDonations();

    } catch (error) {
        alert("Error: " + error.message);
    }
}

       
    // Save food donation
    foodForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const donation = {
            donorName: document.getElementById("donorName").value,
            foodName: document.getElementById("foodName").value,
            foodQuantity: document.getElementById("foodQuantity").value,
            foodType: document.getElementById("foodType").value,
            pickupLocation: document.getElementById("pickupLocation").value,
            contactNumber: document.getElementById("contactNumber").value,
            preparationDate: document.getElementById("preparationDate").value
        };

        try {
            const response = await fetch("/api/donations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(donation)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Donation failed");
            }

            alert("Food donation saved successfully!");

            foodForm.reset();
            document.getElementById("donationForm").style.display = "none";

            await loadDonations();

        } catch (error) {
            alert("Error saving donation: " + error.message);
        }
    });

    // Save NGO registration
    ngoForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const ngo = {
            ngoName: document.getElementById("ngoName").value,
            contactPerson: document.getElementById("contactPerson").value,
            ngoEmail: document.getElementById("ngoEmail").value,
            ngoPhone: document.getElementById("ngoPhone").value,
            ngoAddress: document.getElementById("ngoAddress").value
        };

        try {
            const response = await fetch("/api/ngos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(ngo)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Registration failed");
            }

            alert("NGO registered successfully!");

            ngoForm.reset();
            document.getElementById("ngoForm").style.display = "none";

        } catch (error) {
            alert("Error registering NGO: " + error.message);
        }
    });

    // Load saved donations when the page opens
    loadDonations();
    loadRequests();
    loadNGOs();
});