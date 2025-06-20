const apiKey = "e54d4431-5dab-474e-b71a-0db1fcb9e659";

const prototypeAvailableItems = {
  0: { name: "Item 0" },
  1: { name: "Item 1" },
  2: { name: "Item 2" },
};

async function getSuggestedItems(uid) {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/v1/secure/items/?' +
      new URLSearchParams({ uid }).toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
      },
    });

    const responseJson = await response.json();

    if (responseJson.uid === null) {
      return responseJson.items.map(itemId => ({
        name: prototypeAvailableItems[itemId]?.name || `Prototype Item ${itemId}`,
        price: "—",
        quantity: "—",
        brand: "—",
        discount: "—",
        img: "",
        link: "#",
        pid: itemId,
      }));
    }

    const dbResponse = await fetch('http://127.0.0.1:8000/api/v1/secure/prototype/db/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({ items: responseJson.items })
    });

    const dbResponseJson = await dbResponse.json();

    return dbResponseJson.items.map(item => ({
      name: item.product_name,
      pid: item.product_id,
      price: item.product_price,
      quantity: item.product_quantity,
      brand: item.product_brand,
      discount: `${item.discount}`,
      img: item.product_image,
      link: item.product_url || "#",
    }));

  } catch (error) {
    console.error("Error fetching suggested items:", error);
    return [];
  }
}

async function loadItems() {
  const uidInput = document.getElementById("uid").value;
  const productList = document.getElementById("productList");
  const predictionDateDiv = document.getElementById("predictionDate");

  productList.innerHTML = "";
  predictionDateDiv.textContent = "";

  const uids = uidInput
    .split(",")
    .map(uid => uid.trim())
    .filter(uid => uid.length > 0);

  for (const uid of uids) {
    try {
      const dateResponse = await fetch('http://127.0.0.1:8000/api/v1/secure/date/?' +
        new URLSearchParams({ uid }).toString(), {
        method: 'GET',
        headers: {
          'X-API-Key': apiKey,
        },
      });

      const dateJson = await dateResponse.json();
      const items = await getSuggestedItems(uid);

      // Create a row element
      const row = document.createElement("div");
      row.className = "user-row";

      const userInfo = document.createElement("span");
      userInfo.innerHTML = `<strong>User ${uid}</strong>`;

      const dateInfo = document.createElement("span");
      dateInfo.textContent = `Predicted Date: ${dateJson.date}`;

      const button = document.createElement("button");
      button.textContent = "View Shopping List";
      button.addEventListener("click", () => {
        const itemListHtml = items.map(i => `
          <div style="display: flex; align-items: center; gap: 1em; margin-bottom: 1em; border-bottom: 1px solid #ddd; padding-bottom: 0.5em;">
            <img src="${i.img}" alt="${i.name}" style="width: 60px; height: 60px; object-fit: contain;">
            <div style="text-align: left;">
              <strong>${i.name}</strong><br>
              Brand: ${i.brand}<br>
              Price: ${i.price}<br>
              Discount: ${i.discount}%
            </div>
          </div>
        `).join("");

        Swal.fire({
          title: `User ${uid} Shopping List`,
          html: `
            <div style="text-align: left;">
              <p><strong>Predicted Date:</strong> ${dateJson.date}</p>
              <div style="max-height: 400px; overflow-y: auto;">
                ${itemListHtml}
              </div>
            </div>
          `,
          width: 1000,
          showCloseButton: true,
          confirmButtonText: 'Close'
        });
      });

      row.appendChild(userInfo);
      row.appendChild(dateInfo);
      row.appendChild(button);

      productList.appendChild(row);

    } catch (error) {
      console.error(`Error for user ${uid}:`, error);
      const errorMsg = document.createElement("p");
      errorMsg.textContent = `Failed to load user ${uid}`;
      productList.appendChild(errorMsg);
    }
  }
}

async function loadUpcomingBuyers() {
  const daysInput = document.getElementById("days").value;
  const upcomingBuyersList = document.getElementById("buyerList");
  upcomingBuyersList.innerHTML = "";

  try {
    const response = await fetch('http://127.0.0.1:8000/api/v1/secure/buyers/?' +
      new URLSearchParams({ days: daysInput }).toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
      },
    });

    const responseJson = await response.json();
    const uids = responseJson.users;
    
    if (uids.length === 0) {
      upcomingBuyersList.innerHTML = "<p>No upcoming buyers found.</p>";
      return;
    }

    for (const uid of uids) {
      try {
        const dateResponse = await fetch('http://127.0.0.1:8000/api/v1/secure/date/?' +
          new URLSearchParams({ uid }).toString(), {
          method: 'GET',
          headers: {
            'X-API-Key': apiKey,
          },
        });

        const dateJson = await dateResponse.json();
        const items = await getSuggestedItems(uid);

        // Create a row element
        const row = document.createElement("div");
        row.className = "user-row";

        const userInfo = document.createElement("span");
        userInfo.innerHTML = `<strong>User ${uid}</strong>`;

        const dateInfo = document.createElement("span");
        dateInfo.textContent = `Predicted Date: ${dateJson.date}`;

        const button = document.createElement("button");
        button.textContent = "View Shopping List";
        button.addEventListener("click", () => {
          const itemListHtml = items.map(i => `
            <div style="display: flex; align-items: center; gap: 1em; margin-bottom: 1em; border-bottom: 1px solid #ddd; padding-bottom: 0.5em;">
              <img src="${i.img}" alt="${i.name}" style="width: 60px; height: 60px; object-fit: contain;">
              <div style="text-align: left;">
                <strong>${i.name}</strong><br>
                Brand: ${i.brand}<br>
                Price: ${i.price}<br>
                Discount: ${i.discount}%
              </div>
            </div>
          `).join("");

          Swal.fire({
            title: `User ${uid} Shopping List`,
            html: `
              <div style="text-align: left;">
                <p><strong>Predicted Date:</strong> ${dateJson.date}</p>
                <div style="max-height: 400px; overflow-y: auto;">
                  ${itemListHtml}
                </div>
              </div>
            `,
            width: 1000,
            showCloseButton: true,
            confirmButtonText: 'Close'
          });
        });

        row.appendChild(userInfo);
        row.appendChild(dateInfo);
        row.appendChild(button);

        upcomingBuyersList.appendChild(row);

      } catch (error) {
        console.error(`Error for user ${uid}:`, error);
        const errorMsg = document.createElement("p");
        errorMsg.textContent = `Failed to load user ${uid}`;
        upcomingBuyersList.appendChild(errorMsg);
      }
    }
  } catch (error) {
    console.error("Error fetching upcoming buyers:", error);
    upcomingBuyersList.innerHTML = "<p>Error loading upcoming buyers.</p>";
  }
}
