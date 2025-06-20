// ==UserScript==
// @name         Daki Smart Shopping List
// @namespace    http://tampermonkey.net/
// @version      1.7
// @description  Adds a button to suggest predicted shopping items, adjusting its position based on cart status
// @author       You
// @match        https://soudaki.com/shop/
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const cartState = {
        items: {},
        updateTotal: function() {
            let total = 0;
            for (const pid in this.items) {
                const item = this.items[pid];
                const price = parseFloat(item.price.replace(',', '.'));
                total += price * item.quantity;
            }
            const subtotalElement = document.querySelector(".typography-body-bold-md.mb-spacing-50.flex.flex-row.justify-between.text-neutral-secondary p:last-child");
            if (subtotalElement) {
                subtotalElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
            }
            const totalPriceElement = document.querySelector(".typography-body-bold-lg.text-neutral-primary");
            if (totalPriceElement) {
                totalPriceElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
            }
        }
    };

function addPredictionButton() {
    let cartObserver = new MutationObserver(() => {
        const cartFooter = document.querySelector(".fixed.bottom-spacing-0.right-spacing-0.flex.w-full.flex-col.items-center.rounded-bl-border-radius-lg.bg-surface-neutral-primary.p-spacing-100.drop-shadow-3xl.t\\:w-\\[482px\\]");

        let button = document.getElementById("predictionButton");

        if (!button && cartFooter) {
            button = document.createElement("button");
            button.id = "predictionButton";
            button.innerHTML = `
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%;">
                    <span>Gerar lista de compras</span>
                    <span style="display: inline-flex; align-items: center; gap: 5px;">
                        by <img src="https://i.postimg.cc/dVHq51P6/Shop-Mate-Logo2.png" alt="ShopMate" style="height: 16px; vertical-align: middle;">
                    </span>
                </div>
            `;
            button.style.cssText = "display: block; margin: 10px auto;";
            button.classList.add("typography-support-button-md", "h-[48px]", "rounded-border-radius-md", "px-spacing-150", "py-spacing-100", "bg-surface-accent-primary", "group-hover:bg-interactive-accent-hover", "hover:bg-interactive-accent-hover", "text-neutral-inverted", "block", "w-full");
            const style = document.createElement('style');
            style.textContent = `
                .loader {
                    position: relative;
                    width: 130px;
                    height: 100px;
                    background-repeat: no-repeat;
                    background-image: linear-gradient(#0277bd, #0277bd), linear-gradient(#29b6f6, #4fc3f7), linear-gradient(#29b6f6, #4fc3f7);
                    background-size: 80px 70px, 30px 50px, 30px 30px;
                    background-position: 0 0, 80px 20px, 100px 40px;
                    margin: 30px auto;
                }
                .loader:after {
                    content: "";
                    position: absolute;
                    bottom: 10px;
                    left: 12px;
                    width: 10px;
                    height: 10px;
                    background: #fff;
                    border-radius: 50%;
                    box-sizing: content-box;
                    border: 10px solid #000;
                    box-shadow: 78px 0 0 -10px #fff, 78px 0 #000;
                    animation: wheelSk 0.75s ease-in infinite alternate;
                }
                .loader:before {
                    content: "";
                    position: absolute;
                    right: 100%;
                    top: 0px;
                    height: 70px;
                    width: 70px;
                    background-image: linear-gradient(#fff 45px, transparent 0), linear-gradient(#fff 45px, transparent 0), linear-gradient(#fff 45px, transparent 0);
                    background-repeat: no-repeat;
                    background-size: 30px 4px;
                    background-position: 0px 11px, 8px 35px, 0px 60px;
                    animation: lineDropping 0.75s linear infinite;
                }
                @keyframes wheelSk {
                    0%, 50%, 100% { transform: translatey(0) }
                    30%, 90% { transform: translatey(-3px) }
                }
                @keyframes lineDropping {
                    0% { background-position: 100px 11px, 115px 35px, 105px 60px; opacity: 1; }
                    50% { background-position: 0px 11px, 20px 35px, 5px 60px }
                    60% { background-position: -30px 11px, 0px 35px, -10px 60px }
                    75%, 100% { background-position: -30px 11px, -30px 35px, -30px 60px; opacity: 0; }
                }
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    text-align: center;
                }
                .loading-text {
                    margin-top: 15px;
                    font-weight: bold;
                    color: #0277bd;
                }
            `;
            document.head.appendChild(style);

          button.onclick = () => {
              const originalText = button.innerHTML;
              button.innerText = "Loading...";
              button.disabled = true;
              let cartContainer = document.querySelector(".m-spacing-100");
              if (!cartContainer) {
                  console.warn("Cart container not found. Creating one...");
                  cartContainer = document.createElement("ul");
                  cartContainer.className = "m-spacing-100";
                  const cartMainArea = document.querySelector(".flex.flex-grow.flex-col.pt-spacing-500");
                  if (cartMainArea) {
                      cartMainArea.insertBefore(cartContainer, cartMainArea.firstChild);
                  } else {
                      console.error("Cart main content area not found. Cannot insert cart container.");
                      return;
                  }
              }

              let emptyCartMessage = document.querySelector(".flex.grow.flex-col.items-center.justify-center.gap-spacing-150.rounded-border-radius-sm.bg-surface-neutral-primary");
                if (emptyCartMessage) {
                    emptyCartMessage.style.display = "none";
                }

              const loadingDiv = document.createElement('div');
              loadingDiv.id = 'loading-animation';
              loadingDiv.className = 'loading-container';
              loadingDiv.innerHTML = `
        <div class="loader"></div>
        <div class="loading-text">Os seus produtos estão a chegar...</div>
    `;
              cartContainer.insertBefore(loadingDiv, cartContainer.firstChild);

              setTimeout(() => {
                  const loadingElement = document.getElementById('loading-animation');
                  if (loadingElement) {
                      loadingElement.remove();
                  }
                  addPredictedItems();
                  button.innerHTML = originalText;
                  button.disabled = false;
              }, 1500);
          };

            cartFooter.appendChild(button);
        }
    });

    cartObserver.observe(document.body, { childList: true, subtree: true });
}

    function updateQuantityControls(itemElement, pid) {
        const quantity = cartState.items[pid].quantity;
        const quantityDisplay = itemElement.querySelector('.quantity-display');
        const removeButtonContainer = itemElement.querySelector('.remove-button-container');

        if (quantityDisplay) {
            quantityDisplay.textContent = quantity;
        }

        if (removeButtonContainer) {
            if (quantity >= 1) {
                removeButtonContainer.innerHTML = `
                    <button class="remove-product-button p-spacing-50" data-pid="${pid}">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-accent-primary">
                            <path fill="currentColor" d="M10.2929 0.292893C10.6834 -0.0976311 11.3166 -0.0976311 11.7071 0.292893C12.0976 0.683418 12.0976 1.31658 11.7071 1.70711L7.41421 6L11.7071 10.2929C12.0976 10.6834 12.0976 11.3166 11.7071 11.7071C11.3166 12.0976 10.6834 12.0976 10.2929 11.7071L6 7.41421L1.70711 11.7071C1.31658 12.0976 0.683418 12.0976 0.292894 11.7071C-0.0976312 11.3166 -0.0976312 10.6834 0.292894 10.2929L4.58579 6L0.292894 1.70711C-0.0976306 1.31658 -0.0976306 0.683418 0.292894 0.292893C0.683418 -0.0976311 1.31658 -0.0976311 1.70711 0.292893L6 4.58579L10.2929 0.292893Z"></path>
                        </svg>
                    </button>
                `;

                const removeButton = removeButtonContainer.querySelector('.remove-product-button');
                if (removeButton) {
                    removeButton.addEventListener('click', () => {
                        const itemId = `cart-item-${pid}`;
                        const element = document.getElementById(itemId);
                        if (element) {
                            element.remove();
                            delete cartState.items[pid];
                            cartState.updateTotal();
                        }
                    });
                }
            } else {
                removeButtonContainer.innerHTML = "";
            }
        }

        const quantityMinusContainer = itemElement.querySelector('.quantity-minus-container');
        if (quantityMinusContainer) {
            if (quantity === 1) {
                quantityMinusContainer.innerHTML = `
                    <button class="trash-button" data-testid="minus-icon-button" data-pid="${pid}">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6.74628 2C6.40008 2 6.11942 2.26863 6.11942 2.6C6.11942 2.93137 6.40008 3.2 6.74628 3.2H9.25373C9.59993 3.2 9.88059 2.93137 9.88059 2.6C9.88059 2.26863 9.59993 2 9.25373 2H6.74628Z" fill="var(--color-text-neutral-inverted)"></path>
                            <path d="M6.50425 6.41542C6.84991 6.39679 7.1459 6.64988 7.16537 6.98073L7.38724 10.7511C7.40671 11.082 7.14228 11.3653 6.79662 11.3839C6.45096 11.4026 6.15497 11.1495 6.1355 10.8186L5.91363 7.04821C5.89416 6.71736 6.15859 6.43405 6.50425 6.41542Z" fill="var(--color-text-neutral-inverted)"></path>
                            <path d="M8.83672 6.98073C8.85619 6.64988 9.15219 6.39679 9.49784 6.41542C9.8435 6.43405 10.1079 6.71736 10.0885 7.04821L9.86659 10.8186C9.84712 11.1495 9.55113 11.4026 9.20547 11.3839C8.85981 11.3653 8.59539 11.082 8.61485 10.7511L8.83672 6.98073Z" fill="var(--color-text-neutral-inverted)"></path>
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M2 4.4C2 4.06863 2.28066 3.8 2.62686 3.8H13.3731C13.7193 3.8 14 4.06863 14 4.4C14 4.73137 13.7193 5 13.3731 5H12.9553L12.1844 12.3791C12.0883 13.2993 11.2793 14 10.3131 14H5.68687C4.72072 14 3.91176 13.2993 3.81562 12.3791L3.04468 5H2.62686C2.28066 5 2 4.73137 2 4.4ZM4.30465 5H11.6954L10.9369 12.2597C10.9048 12.5664 10.6352 12.8 10.3131 12.8H5.68687C5.36482 12.8 5.09517 12.5664 5.06312 12.2597L4.30465 5Z" fill="var(--color-text-neutral-inverted)"></path>
                        </svg>
                    </button>
                `;

                const trashButton = quantityMinusContainer.querySelector('.trash-button');
                if (trashButton) {
                    trashButton.addEventListener('click', () => {
                        const itemId = `cart-item-${pid}`;
                        const element = document.getElementById(itemId);
                        if (element) {
                            element.remove();
                            delete cartState.items[pid];
                            cartState.updateTotal();
                        }
                    });
                }
            } else {
                quantityMinusContainer.innerHTML = `
                    <button class="minus-button flex items-center justify-center" data-pid="${pid}">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-neutral-inverted">
                            <path d="M3 8L13 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
                        </svg>
                    </button>
                `;

                const minusButton = quantityMinusContainer.querySelector('.minus-button');
                if (minusButton) {
                    minusButton.addEventListener('click', () => {
                        cartState.items[pid].quantity -= 1;
                        updateQuantityControls(itemElement, pid);
                        cartState.updateTotal();
                    });
                }
            }
        }
    }

    function createItemHTML(item) {
        const itemId = `cart-item-${item.pid}`;
        if (!cartState.items[item.pid]) {
            cartState.items[item.pid] = {
                ...item,
                quantity: 1
            };
        }

        const itemLi = document.createElement("li");
        itemLi.id = itemId;
        itemLi.classList.add("mb-spacing-100", "text-accent-primary");

        itemLi.innerHTML = `
           <div class="rounded-border-radius-lg bg-surface-neutral-tertiary">
              <div class="flex overflow-hidden rounded-border-radius-lg border-width-md border-border-neutral-main bg-surface-neutral-primary">
                 <a class="cursor-pointer" href="/shop/p/${item.name.toLowerCase().replace(/\s+/g, '-')}__${item.pid}/">
                    <div class="relative mr-spacing-50 flex h-[150px] w-[100px] shrink-0 items-center justify-center bg-surface-neutral-secondary p-spacing-25 t:w-[126px]">
                       <div class="">
                          <img alt="${item.name}" loading="lazy" decoding="async" class="w:full h:full object-contain" src="${item.img}" style="position: absolute; height: 100%; width: 100%; inset: 0px; color: transparent;">
                       </div>
                    </div>
                 </a>
                 <div class="flex w-full flex-col justify-between p-spacing-50">
                    <div class="flex flex-row items-start justify-between">
                       <div class="flex flex-col gap-spacing-50">
                          <p class="typography-body-bold-sm line-clamp-2 break-words text-neutral-primary">${item.name}</p>
                          <p class="typography-label-md text-neutral-tertiary">${item.quantity}</p>
                       </div>
                       <div class="remove-button-container">
                          <button class="remove-product-button p-spacing-50" data-pid="${item.pid}">
                             <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-accent-primary">
                                <path fill="currentColor" d="M10.2929 0.292893C10.6834 -0.0976311 11.3166 -0.0976311 11.7071 0.292893C12.0976 0.683418 12.0976 1.31658 11.7071 1.70711L7.41421 6L11.7071 10.2929C12.0976 10.6834 12.0976 11.3166 11.7071 11.7071C11.3166 12.0976 10.6834 12.0976 10.2929 11.7071L6 7.41421L1.70711 11.7071C1.31658 12.0976 0.683418 12.0976 0.292894 11.7071C-0.0976312 11.3166 -0.0976312 10.6834 0.292894 10.2929L4.58579 6L0.292894 1.70711C-0.0976306 1.31658 -0.0976306 0.683418 0.292894 0.292893C0.683418 -0.0976311 1.31658 -0.0976311 1.70711 0.292893L6 4.58579L10.2929 0.292893Z"></path>
                             </svg>
                          </button>
                       </div>
                    </div>
                    <div class="flex w-full items-end justify-between">
                       <div class="">
                          <div class="flex flex-col">
                             <span class="item-price typography-body-bold-md text-accent-secondary">R$ ${item.price}</span>
                          </div>
                       </div>
                       <div class="relative h-[2rem] w-full max-w-[100px]">
                          <div data-testid="product-quantity-button" class="absolute w-full">
                             <div class="z-index-5 flex h-full w-full select-none items-center rounded-border-radius-md justify-between bg-surface-accent-primary p-spacing-50 t:px-spacing-100 text-neutral-inverted" data-state="closed">
                                <div class="quantity-minus-container flex items-center justify-center">
                                <button class="trash-button" data-testid="minus-icon-button" data-pid="${item.pid}">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M6.74628 2C6.40008 2 6.11942 2.26863 6.11942 2.6C6.11942 2.93137 6.40008 3.2 6.74628 3.2H9.25373C9.59993 3.2 9.88059 2.93137 9.88059 2.6C9.88059 2.26863 9.59993 2 9.25373 2H6.74628Z" fill="var(--color-text-neutral-inverted)"></path>
                                    <path d="M6.50425 6.41542C6.84991 6.39679 7.1459 6.64988 7.16537 6.98073L7.38724 10.7511C7.40671 11.082 7.14228 11.3653 6.79662 11.3839C6.45096 11.4026 6.15497 11.1495 6.1355 10.8186L5.91363 7.04821C5.89416 6.71736 6.15859 6.43405 6.50425 6.41542Z" fill="var(--color-text-neutral-inverted)"></path>
                                    <path d="M8.83672 6.98073C8.85619 6.64988 9.15219 6.39679 9.49784 6.41542C9.8435 6.43405 10.1079 6.71736 10.0885 7.04821L9.86659 10.8186C9.84712 11.1495 9.55113 11.4026 9.20547 11.3839C8.85981 11.3653 8.59539 11.082 8.61485 10.7511L8.83672 6.98073Z" fill="var(--color-text-neutral-inverted)"></path>
                                    <path fill-rule="evenodd" clip-rule="evenodd" d="M2 4.4C2 4.06863 2.28066 3.8 2.62686 3.8H13.3731C13.7193 3.8 14 4.06863 14 4.4C14 4.73137 13.7193 5 13.3731 5H12.9553L12.1844 12.3791C12.0883 13.2993 11.2793 14 10.3131 14H5.68687C4.72072 14 3.91176 13.2993 3.81562 12.3791L3.04468 5H2.62686C2.28066 5 2 4.73137 2 4.4ZM4.30465 5H11.6954L10.9369 12.2597C10.9048 12.5664 10.6352 12.8 10.3131 12.8H5.68687C5.36482 12.8 5.09517 12.5664 5.06312 12.2597L4.30465 5Z" fill="var(--color-text-neutral-inverted)"></path>
                                </svg>
                                </button>
                                </div>
                                <span class="quantity-display typography-body-bold-sm leading-4 text-neutral-inverted">1</span>
                                <button class="plus-button flex items-center justify-center" data-pid="${item.pid}">
                                   <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-neutral-inverted">
                                      <path d="M8 3V13" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
                                      <path d="M3 8L13 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>
                                   </svg>
                                </button>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        `;

        return itemLi;
    }

    function setupItemEventListeners(itemLi, item) {
        const pid = item.pid;
        const plusButton = itemLi.querySelector('.plus-button');
        if (plusButton) {
            plusButton.addEventListener('click', () => {
                cartState.items[pid].quantity += 1;
                updateQuantityControls(itemLi, pid);
                cartState.updateTotal();
            });
        }

        const removeButton = itemLi.querySelector('.remove-product-button');
        if (removeButton) {
            removeButton.addEventListener('click', () => {
                itemLi.remove();
                delete cartState.items[pid];
                cartState.updateTotal();
            });
        }

        const trashButton = itemLi.querySelector('.trash-button');
        if (trashButton) {
            trashButton.addEventListener('click', () => {
                itemLi.remove();
                delete cartState.items[pid];
                cartState.updateTotal();
            });
        }
    }

    // In a production enviroment this would be secret.
    const apiKey = "5f0c7127-3be9-4488-b801-c7b6415b45e9"

    const availableItems = [
        {
            name: "Leite Uht Integral Italac",
            price: "6,09",
            pid: "5405536",
            quantity: "1L",
            brand: "Italac",
            discount: "35%",
            img: "https://assets.jokrtech.com/small_0f969a325576_ext750_f86cd75bfc.png"
        },
        {
            name: "Arroz Branco",
            price: "7,69",
            pid: "5405537",
            quantity: "1kg",
            brand: "Camil",
            discount: "10%",
            img: "https://assets.jokrtech.com/small_PROD_151101003_P1_d34578c4b0.png"
        },
        {
            name: "Feijão Preto",
            price: "8,79",
            pid: "5405538",
            quantity: "1kg",
            brand: "Camil",
            discount: "15%",
            img: "https://assets.jokrtech.com/small_PROD_151101005_P1_84a43480da.png"
        },
        {
            name: "Spaghetti Barilla",
            price: "14,79",
            pid: "5405539",
            quantity: "500g",
            brand: "Barilla",
            discount: "5%",
            img: "https://assets.jokrtech.com/small_BR_8076800195057_P1_fe5934f27a.png"
        },
        {
            name: "Óleo de Soja",
            price: "9,79",
            pid: "5405540",
            quantity: "900ml",
            brand: "Liza",
            discount: "20%",
            img: "https://assets.jokrtech.com/small_139e9a325341_ext750_f7ecb268ae.png"
        },
        {
            name: "Açúcar Refinado",
            price: "5,39",
            pid: "5405541",
            quantity: "1kg",
            brand: "União",
            discount: "8%",
            img: "https://assets.jokrtech.com/small_PROD_151105007_P1_d7e382d4b1.png"
        },
        {
            name: "Café Torrado e Moído",
            price: "34,99",
            pid: "5405542",
            quantity: "500g",
            brand: "Pilão",
            discount: "12%",
            img: "https://assets.jokrtech.com/small_PROD_7896089011357_P1_bb9e1d18e5.png"
        },
        {
            name: "Whisky Ballantine's Finest Blended Escocês",
            price: "94,29",
            pid: "15000003538",
            quantity: "1 L",
            brand: "Ballantine",
            discount: "12%",
            img: "https://assets.jokrtech.com/small_PROD_15000003538_P1_417f8707c7.png"
        },
        {
            name: "Refrigerante Coca-Cola",
            price: "12,79",
            pid: "5405543",
            quantity: "2L",
            brand: "Coca-Cola",
            discount: "5%",
            img: "https://assets.jokrtech.com/small_PROD_150304009_P1_121ce2293c.png"
        },
        {
            name: "Água Mineral com Gás",
            price: "4,09",
            pid: "5405544",
            quantity: "1.5 L",
            brand: "Crystal",
            discount: "10%",
            img: "https://assets.jokrtech.com/small_PROD_15000001841_P1_878febd90c.png"
        },
        {
            name: "Iogurte Natural Integral",
            price: "3,69",
            pid: "5405545",
            quantity: "150g",
            brand: "Vigor",
            discount: "7%",
            img: "https://assets.jokrtech.com/small_BR_7896625210763_P1_e57ae2c8d1.png"
        },
        {
            name: "Presunto Fatiado",
            price: "14,29",
            pid: "5405546",
            quantity: "200g",
            brand: "Sadia",
            discount: "15%",
            img: "https://assets.jokrtech.com/small_PROD_151206004_P1_0b2a83be5f.png"
        },
        {
            name: "Queijo Mussarela Fatiado",
            price: "12,99",
            pid: "5405547",
            quantity: "150g",
            brand: "Sadia",
            discount: "10%",
            img: "https://assets.jokrtech.com/small_PROD_15000005701_P1_19e27a8ff5.png"
        },
        {
            name: "Pão de Forma Integral",
            price: "11,09",
            pid: "5405548",
            quantity: "450g",
            brand: "Wickbold",
            discount: "20%",
            img: "https://assets.jokrtech.com/small_BR_7896066317595_P1_593de109fb.png"
        },
        {
            name: "Margarina com Sal",
            price: "8,99",
            pid: "5405549",
            quantity: "500g",
            brand: "Qualy",
            discount: "10%",
            img: "https://assets.jokrtech.com/small_a0b67a325214_ext750_26a0fdb847.png"
        },
        {
            name: "Molho de Tomate Tradicional",
            price: "3,49",
            pid: "5405550",
            quantity: "300g",
            brand: "Pomarola",
            discount: "12%",
            img: "https://assets.jokrtech.com/small_BR_7896036099988_P1_badd3379e6.png"
        },
        {
            name: "Farinha de Trigo",
            price: "7,29",
            pid: "5405551",
            quantity: "1kg",
            brand: "Dona Benta",
            discount: "8%",
            img: "https://assets.jokrtech.com/small_BR_7896005202074_P1_b0e71fdf9b.png"
        },
        {
            name: "Sabonete em Barra",
            price: "2,69",
            pid: "5405552",
            quantity: "85g",
            brand: "Lux",
            discount: "15%",
            img: "https://assets.jokrtech.com/small_BR_7891150059849_P1_6795645e2f.png"
        },
        {
            name: "Shampoo Anticaspa",
            price: "35,19",
            pid: "5405553",
            quantity: "400ml",
            brand: "Head & Shoulders",
            discount: "20%",
            img: "https://assets.jokrtech.com/PROD_15000005526_P1_6dbf0570d3.png"
        },
        {
            name: "Papel Higiênico Folha Dupla",
            price: "14,79",
            pid: "5405554",
            quantity: "1 pacote",
            brand: "Daki",
            discount: "18%",
            img: "https://assets.jokrtech.com/small_BR_7896076001903_P1_4fb0988548.png"
        }
    ];

    
    async function getSuggestedItems(uid) {
        const response = await fetch('http://127.0.0.1:8000/api/v1/secure/items/?' + 
                new URLSearchParams({ uid }).toString(), {
            method: 'GET',
            headers: {
                'X-API-Key': apiKey,
                'Access-Control-Allow-Origin': 'http://127.0.0.1:8000',
                'Access-Control-Request-Method': 'GET'
            },
        });
        const responseJson = await response.json()
        if (responseJson.uid === null)
            return responseJson.items.map(itemId => prototypeAvailableItems[itemId]);
        
        // On a real product this fetch call would be to their database
        const dbResponse = await fetch('http://127.0.0.1:8000/api/v1/secure/prototype/db/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': apiKey,
                'Access-Control-Allow-Origin': 'http://127.0.0.1:8000',
                'Access-Control-Request-Method': 'POST'
            },
            body: JSON.stringify({items: responseJson.items})
        });
        const dbResponseJson = await dbResponse.json()
        // Items here only contain name and pid.
        return  dbResponseJson.items.map(item => ({
            name: item.name,
            pid: item.pid,
            price: "0,00",
            quantity: "N/A",
            brand: "Daki",
            discount: "0%",
            img: "https://st4.depositphotos.com/14953852/24787/v/450/depositphotos_247872612-stock-illustration-no-image-available-icon-vector.jpg"
        }))
    }

    function addPredictedItems() {
        let cartContainer = document.querySelector(".m-spacing-100");

        if (!cartContainer) {
            console.warn("Cart container not found. Creating one...");

            cartContainer = document.createElement("ul");
            cartContainer.className = "m-spacing-100";

            const cartMainArea = document.querySelector(".flex.flex-grow.flex-col.pt-spacing-500");

            if (cartMainArea) {
                cartMainArea.insertBefore(cartContainer, cartMainArea.firstChild);
            } else {
                console.error("Cart main content area not found. Cannot insert cart container.");
                return;
            }
        }

        let subtotalContainer = document.querySelector(
            ".typography-body-bold-md.mb-spacing-50.flex.flex-row.justify-between.text-neutral-secondary"
        );

        if (!subtotalContainer) {
            const outerContainer = document.createElement("div");
            outerContainer.className =
                "mb-spacing-50 rounded-border-radius-md bg-surface-neutral-secondary px-spacing-100 py-spacing-50";

            subtotalContainer = document.createElement("div");
            subtotalContainer.className =
                "typography-body-bold-md mb-spacing-50 flex flex-row justify-between text-neutral-secondary";
            subtotalContainer.innerHTML = `
                <p>Subtotal</p>
                <p>R$ 313,20</p>
            `;

            const infoText = document.createElement("p");
            infoText.className =
                "typography-label-md text-semantic-informative";
            infoText.innerText =
                "Os valores podem ser alterados de acordo com o endereço de entrega.";

            outerContainer.appendChild(subtotalContainer);
            outerContainer.appendChild(infoText);

            const cartFooter = document.querySelector(
                ".fixed.bottom-spacing-0.right-spacing-0.flex.w-full.flex-col.items-center"
            );

            if (cartFooter) {
                cartFooter.insertBefore(outerContainer, cartFooter.firstChild);
            }
            let button = document.querySelector("button.bg-surface-neutral-disabled.text-neutral-disabled[data-cy='button']");
            console.log(button);

            if (button) {
                button.removeAttribute("disabled");
                button.classList.remove(
                    "bg-surface-neutral-disabled",
                    "text-neutral-disabled",
                    "hover:bg-support-secondary-50"
                );
                button.classList.add(
                    "bg-surface-accent-primary",
                    "group-hover:bg-interactive-accent-hover",
                    "hover:bg-interactive-accent-hover",
                    "text-neutral-inverted"
                );
            }
            const firstWrapper = document.querySelector('.flex.flex-grow.items-center.justify-center');

            if (firstWrapper) {
                const parent = firstWrapper.parentNode;
                while (firstWrapper.firstChild) {
                    parent.insertBefore(firstWrapper.firstChild, firstWrapper);
                }
                firstWrapper.remove();
                console.log('First wrapper removed, children preserved!');
            } else {
                console.warn('First wrapper div not found!');
            }

            const secondWrapper = document.querySelector('.flex.grow.flex-col.items-center.justify-center.gap-spacing-150.rounded-border-radius-sm.bg-surface-neutral-primary');

            if (secondWrapper) {
                const parent = secondWrapper.parentNode;
                const hr = document.createElement('hr');
                hr.className = 'w-[311px] self-center border-border-neutral-main';
                const newDiv = document.createElement('div');
                newDiv.className = 'p-smx-spacing-100 mx-spacing-100 flex justify-center pb-[14rem]';

                newDiv.innerHTML = `
                    <button class="mt-spacing-100 flex items-center" type="button">
                    <p class="typography-support-button-sm text-accent-primary">Limpar lista</p>
                    <svg width="30" height="30" viewBox="-2 -2 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6.74628 2C6.40008 2 6.11942 2.26863 6.11942 2.6C6.11942 2.93137 6.40008 3.2 6.74628 3.2H9.25373C9.59993 3.2 9.88059 2.93137 9.88059 2.6C9.88059 2.26863 9.59993 2 9.25373 2H6.74628Z" fill="var(--color-text-accent-primary)"></path>
                        <path d="M6.50425 6.41542C6.84991 6.39679 7.1459 6.64988 7.16537 6.98073L7.38724 10.7511C7.40671 11.082 7.14228 11.3653 6.79662 11.3839C6.45096 11.4026 6.15497 11.1495 6.1355 10.8186L5.91363 7.04821C5.89416 6.71736 6.15859 6.43405 6.50425 6.41542Z" fill="var(--color-text-accent-primary)"></path>
                        <path d="M8.83672 6.98073C8.85619 6.64988 9.15219 6.39679 9.49784 6.41542C9.8435 6.43405 10.1079 6.71736 10.0885 7.04821L9.86659 10.8186C9.84712 11.1495 9.55113 11.4026 9.20547 11.3839C8.85981 11.3653 8.59539 11.082 8.61485 10.7511L8.83672 6.98073Z" fill="var(--color-text-accent-primary)"></path>
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M2 4.4C2 4.06863 2.28066 3.8 2.62686 3.8H13.3731C13.7193 3.8 14 4.06863 14 4.4C14 4.73137 13.7193 5 13.3731 5H12.9553L12.1844 12.3791C12.0883 13.2993 11.2793 14 10.3131 14H5.68687C4.72072 14 3.91176 13.2993 3.81562 12.3791L3.04468 5H2.62686C2.28066 5 2 4.73137 2 4.4ZM4.30465 5H11.6954L10.9369 12.2597C10.9048 12.5664 10.6352 12.8 10.3131 12.8H5.68687C5.36482 12.8 5.09517 12.5664 5.06312 12.2597L4.30465 5Z" fill="var(--color-text-accent-primary)"></path>
                    </svg>
                    </button>
                `;

                secondWrapper.remove();
                parent.appendChild(hr);
                parent.appendChild(newDiv);

                console.log('Second wrapper removed, children appended to parent!');
            } else {
                console.warn('Second wrapper div not found!');
            }
        }

        const uid = 210;
        getSuggestedItems(uid).then(suggestedItems => {
            suggestedItems.forEach(item => {
                const existingItem = document.getElementById(`cart-item-${item.pid}`);
                if (existingItem) return;

                const itemLi = createItemHTML(item);
                cartContainer.appendChild(itemLi);
                setupItemEventListeners(itemLi, item);
            })

            cartState.updateTotal();
        });
    }

    addPredictionButton();
})();
