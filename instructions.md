# How to run the API

To start, make sure you are in the `backend` directory. If you're not:
```shell
cd backend
```

## How to run (Linux & MacOS)

Give the script permission to run
```shell
chmod +x api.sh
```

And run
```shell
./api.sh
```

## How to run (Windows)

Run
```shell
.\api.bat
```



After it's running you can access the documentation at http://127.0.0.1:8000/docs/.
To easily test the API you should use something like the [Talend Chrome Extension](https://chromewebstore.google.com/detail/talend-api-tester-free-ed/aejoelaoggembcahagimdiliamlcdmfm) to easily send HTTP requests with headers.


# Installation

## Step 1: Install Tampermonkey

   - [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)


### Step 2: Install the Script
1. Click on the Tampermonkey icon in your browser
2. Select "Create a new script..."
3. Copy and paste the entire script provided to you (find it on the prototype folder => continente.user.js)
4. Press Ctrl+S or click File > Save to save the script





## How to use (API)


1. After activation you can access the localhost website http://127.0.0.1:8000/

2. You can:

    - Retrieve users' shopping lists.

    - Get a list of users who have upcoming orders.


## How to Use

1. **Visit the Continente Website Shop**: Go to https://www.continente.pt/

2. **Find the Button**: Once on the shopping page, open the shopping cart.

3. **Get the Shopping List**: Click the ShopMate button to initiate the product generation process.

4. **Browse Suggested Products**: After a brief loading period, your cart will be populated with recommended products.

