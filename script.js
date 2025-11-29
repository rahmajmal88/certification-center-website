document.getElementById("validateButton").addEventListener("click", function () {
    const selectedFormations = [];
    const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');

    if (checkboxes.length < 2 || checkboxes.length > 3) {
        alert("Veuillez sélectionner entre 2 et 3 formations.");
        return;
    }

    checkboxes.forEach((checkbox) => {
        const [name, price, duration] = checkbox.value.split("-");
        selectedFormations.push({
            name,
            price: parseFloat(price),
            duration: parseInt(duration),
        });
    });

    const startDate = new Date(document.getElementById("startDate").value);
    const today = new Date();
    const todayseven = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    if (startDate < today) {
        alert("Choisissez une date actuelle ou future. Une date passée n'est pas valide.");
        return;
    }

    if (startDate < todayseven) {
        alert("La première formation doit commencer au moins une semaine après la date actuelle.");
        return;
    }

    let currentStartDate = new Date(startDate);
    const summaryTable = document.querySelector("#summaryTable tbody");
    summaryTable.innerHTML = "";
    let totalPrice = 0;

    selectedFormations.forEach((formation) => {
        const endDate = new Date(currentStartDate.getTime() + formation.duration * 7 * 24 * 60 * 60 * 1000);
        summaryTable.innerHTML += `
            <tr>
                <td>${formation.name}</td>
                <td>${formation.duration} semaines</td>
                <td>${formation.price} DT</td>
                <td>${currentStartDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}</td>
            </tr>
        `;
        totalPrice += formation.price;
        currentStartDate = new Date(endDate.getTime() + 2 * 24 * 60 * 60 * 1000);
    });

    if (totalPrice > 1500) {
        totalPrice *= 0.9; 
    }

    document.getElementById("totalPrice").innerText = `Prix Total: ${totalPrice.toFixed(2)} DT`;

    
    document.getElementById("registrationForm").dataset.totalPrice = totalPrice;
    document.getElementById("registrationForm").dataset.formationsDetails = JSON.stringify(
        selectedFormations.map((f) => `- ${f.name} (${f.duration} semaines, ${f.price} DT)`)
    );
});


document.getElementById("downloadPDF").addEventListener("click", function () {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    try {
        
        const nom = document.getElementById("nom")?.value.trim() || "Non spécifié";
        const prenom = document.getElementById("prenom")?.value.trim() || "Non spécifié";
        const email = document.getElementById("email")?.value.trim() || "Non spécifié";
        const telephone = document.getElementById("telephone")?.value.trim() || "Non spécifié";
        const niveau = document.getElementById("niveau")?.value.trim() || "Non spécifié";
        const startDate = document.getElementById("startDate")?.value.trim() || "Non spécifié";

        
        const form = document.getElementById("registrationForm");
        const formationsDetails = JSON.parse(form.dataset.formationsDetails || "[]");
        const totalPrice = form.dataset.totalPrice || "Non calculé";

        const recap = `
Nom : ${nom}
Prénom : ${prenom}
Email : ${email}
Téléphone : ${telephone}
Niveau : ${niveau}
Date de début : ${startDate}

Formations choisies :
${formationsDetails.join("\n")}

Prix Total : ${totalPrice} DT
`;

        
        doc.text("Récapitulatif des Formations", 10, 10);
        doc.text(recap, 10, 20);

        
        doc.save("formations_recapitulatif.pdf");
    } catch (error) {
        console.error("Erreur lors de la génération du PDF:", error);
        alert("Une erreur est survenue lors de la génération du PDF.");
    }
});
