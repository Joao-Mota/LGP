// ==UserScript==
// @name         Continente Smart Shopping List
// @namespace    http://tampermonkey.net/
// @version      1.5
// @description  Adds a button to suggest predicted shopping items, adjusting its position based on cart status
// @author       You
// @match        https://www.continente.pt/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // In a production enviroment this would be secret.
    const apiKey = "e54d4431-5dab-474e-b71a-0db1fcb9e659"

    const prototypeAvailableItems = [
        {
            name: "Leite UHT Meio Gordo",
            price: "€0,84",
            pid: "5405536",
            quantity: "1L",
            brand: "Continente",
            discount: "35%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw9a1f7d66/images/col/687/6879912-frente.jpg",
            link: "https://www.continente.pt/produto/leite-uht-meio-gordo-continente-6879912.html",
        },
        {
            name: "Arroz Agulha",
            price: "€1,69",
            pid: "5405537",
            quantity: "1kg",
            brand: "Cigala",
            discount: "10%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw3be01bc5/images/col/230/2305902-frente.jpg",
            link: "https://www.continente.pt/produto/arroz-agulha-cigala-2305902.html",
        },
        {
            name: "Feijão Preto Cozido",
            price: "€2,09",
            pid: "5405538",
            quantity: "845g",
            brand: "Compal da Horta",
            discount: "15%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwe541e8cc/images/col/239/2395877-frente.png",
            link: "https://www.continente.pt/produto/feijao-preto-cozido-compal-da-horta-2395877.html",
        },
        {
            name: "Massa Esparguete",
            price: "€0,88",
            pid: "5405539",
            quantity: "500g",
            brand: "Milaneza",
            discount: "5%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw0537f9dd/images/col/770/7702575-frente.jpg",
            link: "https://www.continente.pt/produto/massa-esparguete-milaneza-7702575.html",
        },
        {
            name: "Molho de Soja",
            price: "€0,99",
            pid: "5405540",
            quantity: "200ml",
            brand: "Continente",
            discount: "20%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw567e7211/images/col/747/7472572-frente.jpg",
            link: "https://www.continente.pt/produto/molho-de-soja-continente-7472572.html",
        },
        {
            name: "Açúcar Branco de Cana",
            price: "€1,19",
            pid: "5405541",
            quantity: "1kg",
            brand: "Sidul",
            discount: "8%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwa4cd7a51/images/col/201/2014579-cima.jpg",
            link: "https://www.continente.pt/produto/acucar-branco-de-cana-sidul-2014579.html",
        },
        {
            name: "Cápsulas de Café",
            price: "€17,99",
            pid: "5405542",
            quantity: "64un",
            brand: "Nescafé Dolce Gusto",
            discount: "12%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw0f853c91/images/col/740/7405690-frente.jpg",
            link: "https://www.continente.pt/produto/capsulas-de-cafe-buondi-int-8-nescafe-dolce-gusto-7405690.html",
        },
        {
            name: "Whisky Bourbon",
            price: "€21,99",
            pid: "15000003538",
            quantity: "70cl",
            brand: "Jack Daniel's",
            discount: "12%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw08ad2fcc/images/col/791/7912123-esquerdo.jpg",
            link: "https://www.continente.pt/produto/whisky-bourbon-jack-daniels-jack-daniels-7912123.html",
        },
        {
            name: "Refrigerante com Gás Lima Limão",
            price: "€0,99",
            pid: "5405543",
            quantity: "1.5L",
            brand: "Sprite",
            discount: "5%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw42854a17/images/col/737/7370808-hero.jpg",
            link: "https://www.continente.pt/produto/refrigerante-com-gas-lima-limao-sprite-7370808.html",
        },
        {
            name: "Água sem Gás Garrafão",
            price: "€1,99",
            pid: "5405544",
            quantity: "7L",
            brand: "Luso",
            discount: "10%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw884d6366/images/col/509/5096262-hero.jpg",
            link: "https://www.continente.pt/produto/agua-sem-gas-garrafao-luso-5096262.html",
        },
        {
            name: "Iogurte Grego Natural",
            price: "€2,49",
            pid: "5405545",
            quantity: "440g",
            brand: "Oikos Danone",
            discount: "7%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw942daa62/images/col/721/7214150-frente.jpg",
            link: "https://www.continente.pt/produto/iogurte-grego-natural-oikos-danone-7214150.html",
        },
        {
            name: "Presunto Fatiado",
            price: "€3,89",
            pid: "5405546",
            quantity: "200g",
            brand: "Casa do Monte",
            discount: "15%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw22e315ad/images/col/721/7218060-frente-fatia.jpg",
            link: "https://www.continente.pt/produto/presunto-fatiado-9-meses-de-cura-casa-do-monte-7218060.html",
        },
        {
            name: "Queijo Cheddar Fundido Fatiado",
            price: "€2,69",
            pid: "5405547",
            quantity: "200g",
            brand: "A Vaca que ri",
            discount: "10%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwe817e22b/images/col/216/2163678-topshot.jpg",
            link: "",
        },
        {
            name: "Pão de Forma Integral sem Côdea",
            price: "€1,99",
            pid: "5405548",
            quantity: "450g",
            brand: "Bimbo",
            discount: "20%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwad6333db/images/col/699/6996106-frente.jpg",
            link: "https://www.continente.pt/produto/queijo-cheddar-fundido-fatiado-a-vaca-que-ri-2163678.html",
        },
        {
            name: "Manteiga com Sal",
            price: "€2,39",
            pid: "5405549",
            quantity: "500g",
            brand: "Mimosa",
            discount: "10%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwc9ad1da4/images/col/221/2211084-frente.png",
            link: "https://www.continente.pt/produto/manteiga-com-sal-mimosa-2211084.html",
        },
        {
            name: "Polpa de Tomate",
            price: "€0,64",
            pid: "5405550",
            quantity: "300g",
            brand: "Guloso",
            discount: "12%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw2e929b1d/images/col/200/2003916-cima-esquerdo.jpg",
            link: "https://www.continente.pt/produto/polpa-de-tomate-guloso-2003916.html",
        },
        {
            name: "Farinha de Trigo Fina com Fermento",
            price: "€1,99",
            pid: "5405551",
            quantity: "1kg",
            brand: "Branca de Neve",
            discount: "8%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwfa04d11e/images/col/200/2004428-direito.jpg",
            link: "https://www.continente.pt/produto/farinha-de-trigo-fina-com-fermento-branca-de-neve-2004428.html",
        },
        {
            name: "Sabonete Líquido Neutro",
            price: "€0,89",
            pid: "5405552",
            quantity: "85g",
            brand: "MyLabel",
            discount: "15%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw004951fe/images/col/811/8110528-frente.jpg",
            link: "https://www.continente.pt/produto/sabonete-liquido-neutro-mylabel-8110528.html",
        },
        {
            name: "Champô Anticaspa Legend CR7",
            price: "€6,59",
            pid: "5405553",
            quantity: "360ml",
            brand: "Linic",
            discount: "20%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dw1426782f/images/col/736/7364165-hero.jpg",
            link: "https://www.continente.pt/produto/champo-anticaspa-legend-cr7-linic-7364165.html",
        },
        {
            name: "Papel Higiénico Super Compact",
            price: "€2,49",
            pid: "5405554",
            quantity: "12 rolos",
            brand: "Renova",
            discount: "18%",
            img: "https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-col-master-catalog/default/dwc893edd8/images/col/488/4883883-hero.jpg",
            link: "https://www.continente.pt/produto/papel-higienico-super-compact-renova-4883883.html",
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
        if (responseJson.uid === null) {
            return responseJson.items.map(itemId => prototypeAvailableItems[itemId]);
        }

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
    }

    function addPredictionButton() {
        let cartObserver = new MutationObserver(() => {
            let emptyCartContainer = document.querySelector(".minicart-empty-container");
            let emptyCartFooter = document.querySelector("#minicart-footer");
            let fullCartFooter = document.querySelector(".minicart-footer");

            let button = document.getElementById("predictionButton");

            if (!button) {
                button = document.createElement("button");
                button.id = "predictionButton";
                button.innerHTML = 'Gerar lista de compras <br> by <img src="https://i.postimg.cc/t4gQXjdk/Shop-Mate-Logo-Branco.png" alt="ShopMate" style="height: 16px; vertical-align: middle;">';
                button.style.cssText = "display: block; margin: 10px auto;";
                button.onclick = addPredictedItems;

                document.body.appendChild(button);
            }

            // Empty Cart
            if (emptyCartContainer && emptyCartFooter && !emptyCartFooter.contains(button)) {
                button.classList.add("button", "button--primary", "minicart-continue-button");
                emptyCartFooter.appendChild(button);
            }
            // Full Cart
            else if (!emptyCartContainer && fullCartFooter && !fullCartFooter.contains(button)) {
                button.classList.add("button", "button--primary", "minicart-add-button");
                fullCartFooter.appendChild(button);
            }
        });

        cartObserver.observe(document.body, { childList: true, subtree: true });
    }

    function addPredictedItems() {
        let cartContainer = document.querySelector(".minicart-brand");

        if (!cartContainer) {
            let emptyCart = document.querySelector(".minicart-empty-container");
            if (emptyCart) {
                emptyCart.style.display = 'none';
            }

            let startBuyingButton = document.querySelector(".button.button--primary.minicart-continue-button");
            if (startBuyingButton) {
                startBuyingButton.style.display = 'none';
            }

            let wrapperCartContainer = document.createElement('div');
            wrapperCartContainer.classList.add('minicart-brands');

            let newCartContainer = document.createElement('div');
            newCartContainer.classList.add('minicart-brand');

            wrapperCartContainer.appendChild(newCartContainer);

            let simpleBarContent = document.querySelector('.simplebar-content');
            if (simpleBarContent) {
                simpleBarContent.insertBefore(wrapperCartContainer, simpleBarContent.firstChild);
            }

            let minicartFooter = document.querySelector('#minicart-footer');
            minicartFooter.innerHTML = `<div class="minicart-footer" bis_skin_checked="1"><div class="threshold_campaign w3-border d-none" bis_skin_checked="1"><div class="campaignBenefitThreshold_message" bis_skin_checked="1"><span class="campaignBenefitThreshold_message_add"></span> <span class="campaignBenefitThreshold_message_value"></span> <span class="campaignBenefitThreshold_message_addtoget"></span> <span class="campaignBenefitThreshold_message_discount"></span> <span class="campaignBenefitThreshold_message_applied"></span> <span class="campaignBenefitThreshold_message_reached"><span class="svg-wrapper col-svg-wrapper svg-icon-success " style="width:16px; height:16px">
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 500 500"><g fill="none" fill-rule="evenodd" transform="scale(24.908214,25.014947)"><path fill="#008002" d="M 17.071,2.929 C 15.182,1.04 12.671,0 10,0 7.329,0 4.818,1.04 2.929,2.929 1.04,4.818 0,7.329 0,10 0,12.671 1.04,15.182 2.929,17.071 4.818,18.96 7.329,20 10,20 12.671,20 15.182,18.96 17.071,17.071 18.96,15.182 20,12.671 20,10 20,7.329 18.96,4.818 17.071,2.929 Z"></path><path fill="#FFF" d="m 13.62,7.627 c -0.173,-0.17 -0.455,-0.17 -0.628,0 L 9.072,11.454 7.008,9.439 C 6.835,9.27 6.553,9.27 6.38,9.439 c -0.173,0.17 -0.173,0.444 0,0.613 l 2.378,2.321 c 0.086,0.085 0.2,0.127 0.314,0.127 0.113,0 0.227,-0.042 0.314,-0.127 L 13.62,8.24 c 0.173,-0.17 0.173,-0.444 0,-0.613 z"></path></g></svg>
            </span></span></div> <div class="threshold_campaign_bar" bis_skin_checked="1"><div class="threshold_campaign_bar_value" bis_skin_checked="1" style="width: 0px;"></div></div></div> <div class="minicart-estimated-total d-flex align-items-center justify-content-between" bis_skin_checked="1"><!----> <div bis_skin_checked="1"><p class="minicart-subtotal-label m-0 mr-sm-4 m-md-0">Subtotal</p></div> <div bis_skin_checked="1"><p class="minicart-subtotal m-0">€8,69</p></div></div> <div class="row no-gutters" bis_skin_checked="1"><div class="col minicart-clean-col" bis_skin_checked="1"><a role="button" class="button button--secondary minicart-clean-button"><span><span class="svg-wrapper col-svg-wrapper svg-icon-trash " style="width:14px; height:19px">
                <svg class="svg-inline icon-trash" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 14 19"><path fill="#EB0203" fill-rule="evenodd" d="M12.833 4.336l-.89 12.283c-.013.641-.443 1.61-1.573 1.61H3.045c-1.211 0-1.557-1.057-1.572-1.62L.583 4.335h12.25zm-.975.946H1.559l.836 11.285c.01.22.093.718.65.718h7.325c.608 0 .648-.584.65-.7l.838-11.303zM8.014.762c.4 0 .738.134 1.006.396.349.343.548.982.614 1.397h3.702c.25 0 .453.196.453.437 0 .24-.203.435-.453.435H.456C.204 3.427 0 3.232 0 2.992s.204-.437.456-.437h3.132c.068-.413.27-1.05.622-1.396.267-.263.605-.397 1.004-.397zm0 .873h-2.8c-.149 0-.26.042-.35.131-.15.146-.287.512-.35.79H8.71c-.062-.281-.196-.644-.343-.79-.093-.09-.202-.13-.354-.13z"></path></svg>
            </span></span></a></div> <div class="col" bis_skin_checked="1"><a role="button" href="https://www.continente.pt/recomendacoes/?rurl=3" class="button button--primary minicart-add-button"><span><span class="svg-wrapper col-svg-wrapper svg-icon-cart " style="width:20px; height:20px">
                <svg class="svg-inline icon-cart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%"><path fill="#EB0203" fill-rule="evenodd" d="M 485.67317,94.386311 C 476.37798,83.847129 463.09468,78.03348 448.30404,78.03348 H 90.690813 L 87.079511,51.327997 C 83.185582,22.539551 62.962285,0 41.011841,0 H 14.727836 C 6.563151,0 0,6.5286975 0,14.580758 c 0,8.05206 6.5945535,14.580758 14.727836,14.580758 h 26.284005 c 4.710398,0 14.696435,9.855222 16.894619,26.021523 L 100.01739,368.0631 c 1.88416,13.77244 9.01256,26.70549 20.1605,36.37417 8.25889,7.15046 18.02511,11.9071 28.26237,13.89679 -4.17655,7.58572 -6.53175,16.25957 -6.53175,25.493 0,29.53459 24.27424,53.59751 54.13815,53.59751 29.8325,0 54.13814,-24.03184 54.13814,-53.59751 0,-8.79818 -2.19818,-17.09897 -5.9979,-24.43598 h 77.12488 c -3.79973,7.33701 -5.96652,15.6378 -5.96652,24.43598 0,29.53459 24.27424,53.59751 54.13817,53.59751 29.83249,0 54.13814,-24.03184 54.13814,-53.59751 0,-8.79818 -2.1982,-17.09897 -5.9979,-24.43598 h 38.56243 c 8.13328,0 14.72783,-6.5287 14.72783,-14.61183 0,-8.02098 -6.59455,-14.54967 -14.72783,-14.54967 H 159.24277 c -14.38241,0 -28.13677,-11.90711 -30.02092,-26.02153 l -3.07746,-22.88154 h 290.6314 c 14.03698,0 27.94834,-5.28513 39.06488,-14.95381 11.11652,-9.6376 18.27632,-22.57065 20.16048,-36.37417 l 21.10259,-156.78201 c 1.94694,-14.51858 -2.10398,-28.29103 -11.43057,-38.861299 z M 220.76053,443.82706 c 0,13.49265 -11.08513,24.46709 -24.68247,24.46709 -13.62874,0 -24.71387,-10.97444 -24.71387,-24.46709 0,-13.49262 11.08513,-24.43598 24.71387,-24.43598 13.59734,0 24.68247,10.94336 24.68247,24.43598 z m 173.43675,0 c 0,13.49265 -11.08512,24.46709 -24.68245,24.46709 -13.62876,0 -24.71388,-10.97444 -24.71388,-24.46709 0,-13.49262 11.08512,-24.43598 24.71388,-24.43598 13.59733,0 24.68245,10.94336 24.68245,24.43598 z m 73.7648,-314.46558 -21.13397,156.782 c -1.88416,14.11442 -15.63851,26.05261 -30.02091,26.05261 H 122.25046 L 94.616142,107.19499 H 448.33544 c 6.18632,0 11.61896,2.2695 15.23028,6.37326 3.64269,4.13484 5.21283,9.73086 4.39636,15.79323 z"></path></svg>
            </span></span> <span class="minicart-add-label">Comprar</span></a></div></div> <div class="minicart-minimumOrderValue row no-gutters justify-content-center" bis_skin_checked="1"><span><span class="svg-wrapper col-svg-wrapper svg-icon-information " style="width:14px; height:14px">
                <svg class="svg-inline icon-information" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 500 500"><path fill="#004071" fill-rule="evenodd" d="M250 0c66.781 0 129.563 26 176.781 73.219C473.97 120.438 500 183.219 500 250s-26 129.563-73.219 176.781C379.562 473.97 316.781 500 250 500s-129.563-26-176.781-73.219C26.03 379.562 0 316.781 0 250S26 120.437 73.219 73.219C120.438 26.03 183.219 0 250 0zm0 29.313c-121.688 0-220.719 99-220.719 220.687 0 121.688 99.063 220.719 220.719 220.719 121.688 0 220.719-99.031 220.719-220.719 0-121.688-99.063-220.719-220.719-220.719zM250 200c9.219 0 16.656 7.469 16.656 16.656V350A16.631 16.631 0 01250 366.656 16.631 16.631 0 01233.344 350V216.656C233.344 207.47 240.78 200 250 200zm0-66.656c9.188 0 16.656 7.469 16.656 16.656 0 9.188-7.469 16.656-16.656 16.656-9.188 0-16.656-7.469-16.656-16.656 0-9.188 7.469-16.656 16.656-16.656z"></path></svg>
            </span></span> Encomenda mínima: €20. Complete a encomenda.
                            </div><button id="predictionButton" class="button button--primary minicart-add-button" style="display: block; margin: 10px auto;">Gerar lista de compras</button></div>`;

            let minicartFooterDiv = document.querySelector('.minicart-footer');
            minicartFooterDiv.style.setProperty('position', 'fixed', 'important');

            cartContainer = newCartContainer;
        }

        let emptyCartFooter = document.querySelector("#minicart-footer");
        emptyCartFooter.style.display = 'none';

        // Create loading animation
        let loadingDiv = document.createElement('div');
        loadingDiv.classList.add('loading');
        loadingDiv.innerHTML = `
            <div class="loading-container">
                <div class="truck-animation">🚚</div>
                <p class="loading-text">Os seus itens estão a chegar...</p>
            </div>
        `;
        const style = document.createElement("style");
        style.innerHTML = `
            .loading-container {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 255, 255, 0.9);
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.2);
            }

            .truck-animation {
                font-size: 30px;
                animation: moveTruck 1s infinite alternate ease-in-out;
            }

            @keyframes moveTruck {
                0% { transform: translateX(0px); }
                100% { transform: translateX(10px); }
            }

            .loading-text {
                font-size: 16px;
                font-weight: bold;
                margin-top: 10px;
            }

            .minicart-brand {
                margin-bottom: 100px;
            }
        `;
        document.head.appendChild(style);

        cartContainer.appendChild(loadingDiv);

        setTimeout(async () => {
            loadingDiv.remove();
            emptyCartFooter.style.display = 'block';

            let minPrice = document.querySelector(".minicart-minimumOrderValue.row.no-gutters.justify-content-center");
            minPrice.style.display = 'none';

            const uid = 210;
            const suggestedItems = await getSuggestedItems(uid);

            suggestedItems.forEach(item => {
                let itemDiv = document.createElement("div");
                itemDiv.classList.add("minicart-product-line");

                itemDiv.innerHTML = `
                <div data-pid="${item.pid}" data-confirmation-image="{&quot;url&quot;:&quot;${item.img}?sw=87&sh=80&quot;,&quot;fallbackimage&quot;:{&quot;url&quot;:&quot;${item.img}?sw=87&sh=80&quot;,&quot;title&quot;:&quot;${item.name}&quot;,&quot;alt&quot;:&quot;${item.name}&quot;},&quot;title&quot;:&quot;${item.name}&quot;,&quot;alt&quot;:&quot;${item.name}&quot;}" data-delay-time="3000" data-product-name="${item.name}" data-in-cart-msg="no carrinho" data-one-product-added="Adicionado ao carrinho" data-remove-from-cart-msg="Removido do carrinho" class="ct-minicart-tile minicart-product-row swipe-product-row"><div class="ct-minicart-inner-tile-wrap row no-gutters ct-slide-container"><div class="ct-minicart-top-details d-flex col-12 col-md-12 col-sm-6"><div class="row w-100 no-gutters"><div class="ct-minicart-image-container col-3"><a href="${item.link}" class="product-link"><picture class="intrinsic intrinsic--square"><img loading="lazy" data-src="${item.img}?sw=280&amp;sh=280" alt="${item.name}" title="${item.name}" class="ct-product-image lazyloaded" src="${item.img}?sw=280&amp;sh=280"></picture></a> <div class="ct-minicart-tile-badge ct-minicart-tile-badge--promotional col-minicart-tile-badge"><img loading="lazy" data-src="${item.img}?sw=60&amp;sh=42" alt="PVP Recomendado: €15,99/un" title="PVP Recomendado: €15,99/un" class="ct-minicart-badge img-fluid lazyloaded" src="https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/-/Sites-continente-Library/default/dwf5980f2e/images/badges/pvpr/col/pvpr.png?sw=60&amp;sh=42"> <div class="ct-product-tile-badge-value-wrapper ct-product-tile-badge-value-wrapper--pvpr col-product-tile-badge-value-wrapper col-product-tile-badge-value-wrapper--pvpr">
                    <span class="ct-product-tile-badge-value--pvpr col-product-tile-badge-value--pvpr">${item.discount}</span>
                    <span class="ct-product-tile-badge-value--pvpr-quantifier col-product-tile-badge-value--pvpr-quantifier">%</span></div></div></div>
                    <div class="ct-minicart-details pwc-ml--8 px-0 col-8"><div class="ct-minicart-name-container">
                    <a href="${item.link}" class="pwc-tile--description ct-minicart-name mb-0">${item.name}</a></div>
                    <div class="ct-minicart-brand-container"><span class="ct-minicart--brand">${item.brand}</span></div> <div class="ct-minicart-capacity-container">${item.quantity}</div>
                    <div class="ct-minicart-swatches"></div> <div data-pid="${item.pid}" class="ct-minicart-total-price col-auto"><p class="ct-minicart-total totalPrice ct-subtitle d-none">${item.price}</p></div> </div>
                    <div class="ct-minicart-remove col pr-0 text-right d-none d-md-block"><button type="button" data-pid="${item.pid}" data-uuid="6c5a20ef1f1c6915facfbb5944" data-action="/on/demandware.store/Sites-continente-Site/default/Cart-RemoveProductLineItem?isMiniCart=true" data-undo-delay="2000" data-toggle="tooltip" data-placement="right" aria-label="Remover produto" title="" class="minicart-remove-product" data-original-title="Remover produto"><span><span class="svg-wrapper col-svg-wrapper svg-icon-trash " style="width:14px; height:19px">
                    <svg class="svg-inline icon-trash" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 14 19"><path fill="#EB0203" fill-rule="evenodd" d="M12.833 4.336l-.89 12.283c-.013.641-.443 1.61-1.573 1.61H3.045c-1.211 0-1.557-1.057-1.572-1.62L.583 4.335h12.25zm-.975.946H1.559l.836 11.285c.01.22.093.718.65.718h7.325c.608 0 .648-.584.65-.7l.838-11.303zM8.014.762c.4 0 .738.134 1.006.396.349.343.548.982.614 1.397h3.702c.25 0 .453.196.453.437 0 .24-.203.435-.453.435H.456C.204 3.427 0 3.232 0 2.992s.204-.437.456-.437h3.132c.068-.413.27-1.05.622-1.396.267-.263.605-.397 1.004-.397zm0 .873h-2.8c-.149 0-.26.042-.35.131-.15.146-.287.512-.35.79H8.71c-.062-.281-.196-.644-.343-.79-.093-.09-.202-.13-.354-.13z"></path></svg>
                    </span></span></button></div></div></div> <div class="ct-minicart-qty-wrapper ct-minicart-bottom-details col-12 col-md-12 col-sm-6"><div class="row no-gutters d-flex ct-minicart-qty-block justify-content-between"><div class="ct-minicart-qty col-6 col-s-5 col-sm-6 col-md-8"><div class="ct-tile-quantity"><div data-pid="${item.pid}" class="ct-tile-quantity minicart"><input type="hidden" class="add-to-cart-url" value="/on/demandware.store/Sites-continente-Site/default/Cart-AddProduct"> <div data-pid="${item.pid}" data-delay-time="3000" data-in-cart-msg="no carrinho" data-one-product-added="Adicionado ao carrinho" data-remove-from-cart-msg="Removido do carrinho" data-stay-open="6000" data-confirmation-image="{&quot;url&quot;:&quot;${item.img}?sw=87&amp;sh=80&quot;,&quot;fallbackimage&quot;:{&quot;url&quot;:&quot;https://www.continente.pt/dw/image/v2/BDVS_PRD/on/demandware.static/Sites-continente-Site/-/default/dweb32bcb0/images/noimagelarge_product.png?sw=87&amp;sh=80&quot;,&quot;title&quot;:&quot;${item.name}&quot;,&quot;alt&quot;:&quot;${item.name}&quot;},&quot;title&quot;:&quot;${item.name}&quot;,&quot;alt&quot;:&quot;${item.name}&quot;}" class="d-none tile-delete-confirmation-btn"></div> <div data-remove-action="/on/demandware.store/Sites-continente-Site/default/Cart-RemoveProductLineItem?isMiniCart=true" data-action="/on/demandware.store/Sites-continente-Site/default/Cart-UpdateQuantity" data-dimension-update="/on/demandware.store/Sites-continente-Site/default/Cart-DimensionUpdate" data-pid="${item.pid}" data-uuid="9293975d9a5817eadcd3982757" data-add-delay="500" data-measure-options="{&quot;hasConversionRate&quot;:false,&quot;hasAlternativeSaleUnit&quot;:false,&quot;unitConversionRate&quot;:0,&quot;minOrderQuantity&quot;:1,&quot;stepQuantity&quot;:1,&quot;primaryunit&quot;:&quot;un&quot;,&quot;secondaryunit&quot;:&quot;un&quot;,&quot;selectedunit&quot;:&quot;primary&quot;,&quot;maxNumberOfUnitsPerSale&quot;:99}" data-price-available="true" class="ct-tile-quantity-update quantity-update" data-has-error="true" data-previous-val="1"><div class="quantity-input-wrapper has-units"><label for="quantity-${item.pid}minicart" class="visually-hidden">
                    Quantidade no carrinho
                    </label> <input data-pid="${item.pid}minicart" name="quantity-${item.pid}minicart" type="text" inputmode="numeric" aria-label="Insira a quantidade" title="" class="add-to-cart-quantity form-control pwc-form-input text-center add-to-cart-quantity-minicart"> <span class="quantity-icon quantity-icon--minus"><button role="button" aria-label="Reduzir quantidade" class="decrease-quantity-btn"><span class="pointer-events--none"><i class="css-math-minus"></i></span></button></span> <span class="quantity-icon quantity-icon--plus"><button role="button" aria-label="Aumentar quantidade" class="increase-quantity-btn"><span class="pointer-events--none"><i class="css-math-plus"></i></span></button> <span class="quantity-btn-disabled-placeholder"></span></span></div> <!----> <!----> <span class="quantity-error pwc-span-product product-allocation">
                    </span></div> <input name="quantity" type="number" min="0" value="" class="quantity-value-mask d-none"></div></div></div> <div data-pid="${item.pid}" class="ct-minicart-total-price col-auto"><p class="ct-minicart-total totalPrice pwc-subtitle">
                    ${item.price}</p></div> <div class="ct-minicart-remove col-auto px-0"><button type="button" data-pid="${item.pid}" data-uuid="6c5a20ef1f1c6915facfbb5944" data-action="/on/demandware.store/Sites-continente-Site/default/Cart-RemoveProductLineItem?isMiniCart=true" aria-label="Remover produto" class="minicart-remove-product"><span><span class="svg-wrapper col-svg-wrapper svg-icon-trash " style="width:14px; height:19px">
                    <svg class="svg-inline icon-trash" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 14 19"><path fill="#EB0203" fill-rule="evenodd" d="M12.833 4.336l-.89 12.283c-.013.641-.443 1.61-1.573 1.61H3.045c-1.211 0-1.557-1.057-1.572-1.62L.583 4.335h12.25zm-.975.946H1.559l.836 11.285c.01.22.093.718.65.718h7.325c.608 0 .648-.584.65-.7l.838-11.303zM8.014.762c.4 0 .738.134 1.006.396.349.343.548.982.614 1.397h3.702c.25 0 .453.196.453.437 0 .24-.203.435-.453.435H.456C.204 3.427 0 3.232 0 2.992s.204-.437.456-.437h3.132c.068-.413.27-1.05.622-1.396.267-.263.605-.397 1.004-.397zm0 .873h-2.8c-.149 0-.26.042-.35.131-.15.146-.287.512-.35.79H8.71c-.062-.281-.196-.644-.343-.79-.093-.09-.202-.13-.354-.13z"></path></svg>
                 </span></span></button></div></div>
            `;

            let discountElement = itemDiv.querySelector(".ct-minicart-tile-badge--promotional");
            if (item.discount === "0") {
                discountElement.style.display = "none";
            }

            cartContainer.appendChild(itemDiv);

                setTimeout(() => {
                    let input = itemDiv.querySelector(`input[name="quantity-${item.pid}minicart"]`);
                    if (input) {
                        input.value = "1 un";
                    }
                }, 100);
            });

            let button = document.getElementById("predictionButton");
            if (button) {
                button.style.display = "none";
                button.disabled = true;
            }

            updateCartTotalPrice();
        }, 2000);
    }

    function waitForLoadingDots() {
        let button = document.getElementById("predictionButton");
        if (!button) return console.log("Button not found.");

        let observer = new MutationObserver((mutations, obs) => {
            let loadingDots = button.querySelector(".loading-dots");
            if (loadingDots) {
                console.log("Loading dots detected and removed!");
                loadingDots.remove();
                button.disabled = false;
                button.style.pointerEvents = "auto";
                obs.disconnect();
            }
        });

        observer.observe(button, { childList: true, subtree: true });
    }

    addPredictionButton();

    function updateCartTotalPrice() {
        let total = 0;
        let totalElement = document.querySelector(".minicart-subtotal");
        let prices = document.querySelectorAll(".ct-minicart-total");

        prices.forEach(priceElement => {
            let price = priceElement.innerText;
            price = price.replace("€", "").replace(",", ".").replace("/un", "").trim();
            total += parseFloat(price);
        });

        totalElement.innerText = `€${total.toFixed(2)}`;
    }

    function handleIncrease(event) {
        let itemDiv = event.target.closest(".minicart-product-line");
        let input = itemDiv.querySelector(`input[name^="quantity-"]`);
        let priceItemDiv = itemDiv.querySelector(".totalPrice");

        if (!input || !priceItemDiv) return;

        let currentValue = parseInt(input.value.replace(" un", "").trim()) || 0;
        let price = parseFloat(priceItemDiv.getAttribute("data-base-price"));

        if (!price) {
            price = parseFloat(priceItemDiv.innerText.replace("€", "").replace(",", ".").trim());
            priceItemDiv.setAttribute("data-base-price", price);
        }

        let newQuantity = currentValue + 1;
        input.value = `${newQuantity} un`;
        priceItemDiv.innerText = `€${(newQuantity * price).toFixed(2)}`;

        updateCartTotalPrice();
    }


    function handleDecrease(event) {
        let itemDiv = event.target.closest(".minicart-product-line");
        let input = itemDiv.querySelector(`input[name^="quantity-"]`);
        let priceItemDiv = itemDiv.querySelector(".totalPrice");

        if (!input || !priceItemDiv) return;

        let currentValue = parseInt(input.value.replace(" un", "").trim()) || 0;
        let price = parseFloat(priceItemDiv.getAttribute("data-base-price"));

        if (!price) {
            price = parseFloat(priceItemDiv.innerText.replace("€", "").replace(",", ".").trim());
            priceItemDiv.setAttribute("data-base-price", price);
        }

        if (currentValue > 1) {
            let newQuantity = currentValue - 1;
            input.value = `${newQuantity} un`;
            priceItemDiv.innerText = `€${(newQuantity * price).toFixed(2)}`;
        }

        updateCartTotalPrice();
    }

    function handleRemove(event) {
        let itemDiv = event.target.closest(".minicart-product-line");
        let input = itemDiv.querySelector(`input[name^="quantity-"]`);
        let priceItemDiv = itemDiv.querySelector(".totalPrice");

        if (!input || !priceItemDiv) return;

        let currentValue = parseInt(input.value.replace(" un", "").trim()) || 0;
        let price = parseFloat(priceItemDiv.getAttribute("data-base-price"));

        if (!price) {
            price = parseFloat(priceItemDiv.innerText.replace("€", "").replace(",", ".").trim());
            priceItemDiv.setAttribute("data-base-price", price);
        }

        let totalPriceForItem = currentValue * price;
        updateCartTotalPriceRemove(totalPriceForItem);
    }

    function updateCartTotalPriceRemove(amountToRemove = 0) {
        let total = 0;
        let totalElement = document.querySelector(".minicart-subtotal");
        let prices = document.querySelectorAll(".ct-minicart-total");

        prices.forEach(priceElement => {
            let price = priceElement.innerText;
            price = price.replace("€", "").replace(",", ".").replace("/un", "").trim();
            total += parseFloat(price);
        });

        total -= amountToRemove;

        totalElement.innerText = `€${total.toFixed(2)}`;
    }


    function observeButtons() {
        document.querySelectorAll(".decrease-quantity-btn").forEach((btn) => {
            btn.removeEventListener("click", handleDecrease);
            btn.addEventListener("click", handleDecrease);
        });

        document.querySelectorAll(".increase-quantity-btn").forEach((btn) => {
            btn.removeEventListener("click", handleIncrease);
            btn.addEventListener("click", handleIncrease);
        });

        document.querySelectorAll(".minicart-remove-product").forEach((btn) => {
            btn.removeEventListener("click", handleRemove);
            btn.addEventListener("click", handleRemove);
        });
    }

    function initObserver() {
        const observer = new MutationObserver(observeButtons);
        observer.observe(document.body, { childList: true, subtree: true });
        observeButtons();
    }

    window.addEventListener("load", initObserver);
})();
