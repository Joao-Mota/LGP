import pandas as pd
import requests
from io import StringIO
import os
from pathlib import Path

class DB:
    # Your old DATA_DIR is no longer needed for CSVs, but kept for potential other uses
    DATA_DIR = Path(__file__).parent.parent.parent / 'data'

    # Google Drive File IDs — replace these with your actual file IDs
    PRODUCTS_CSV_ID = "1ZWRe926DMdSiUvyjXVabzysZ3KvHqV6x"
    FINAL_PREDICTIONS_CSV_ID = "1Ol1z9Oh2w1rXZyb6k5-Eqf8YprexTwe-"
    DATE_PREDICTION_CSV_ID = "1o_bs-8DObR_YdG2oG9Mu2cSgtNmMdSWm"

    # Helper functions to load CSV from Google Drive and cache locally
    @staticmethod
    def load_csv_from_gdrive(file_id: str) -> pd.DataFrame:
        url = f"https://drive.google.com/uc?export=download&id={file_id}"
        response = requests.get(url)
        if response.status_code != 200:
            raise Exception(f"Failed to download CSV from Google Drive: {response.status_code}")
        return pd.read_csv(StringIO(response.text))

    @staticmethod
    def cached_csv(file_path: str, file_id: str) -> pd.DataFrame:
        if not os.path.exists(file_path):
            df = DB.load_csv_from_gdrive(file_id)
            df.to_csv(file_path, index=False)
        return pd.read_csv(file_path)

    # API keys and users (unchanged)
    api_keys = {  # (should come from a file)
        "e54d4431-5dab-474e-b71a-0db1fcb9e659": "7oDYjo3d9r58EJKYi5x4E8",
        "5f0c7127-3be9-4488-b801-c7b6415b45e9": "mUP7PpTHmFAkxcQLWKMY8t",
    }

    users = {  # (should come from a file)
        "7oDYjo3d9r58EJKYi5x4E8": {
            "name": "Continente",
            "items": 20,
        },
        "mUP7PpTHmFAkxcQLWKMY8t": {
            "name": "Daki",
            "items": 20,
        },
    }

    # Load CSVs using Google Drive + caching
    products = cached_csv("/tmp/products.csv", PRODUCTS_CSV_ID).set_index('product_id').T.to_dict()
    clients_results = (lambda x: x[x.pred_prob >= 0.5])(
        cached_csv("/tmp/final_predictions.csv", FINAL_PREDICTIONS_CSV_ID)
    ).drop(columns=['pred_prob'])

    date_prediction = cached_csv("/tmp/date_prediction.csv", DATE_PREDICTION_CSV_ID)

    @staticmethod
    def check_api_key(api_key: str):
        return api_key in DB.api_keys

    @staticmethod
    def get_user_from_api_key(api_key: str):
        return DB.users[DB.api_keys[api_key]]

    @staticmethod
    def get_client_list(client_id: int):
        res = DB.clients_results[DB.clients_results.user_id == client_id]
        return None if res.empty else list(res.product_id)

    @staticmethod
    def get_days_until_next_order(client_id: int):
        row = DB.date_prediction[DB.date_prediction.user_id == client_id]
        return None if row.empty else int(row.iloc[0].days_until_next_order)

    @staticmethod
    def get_users_buying_in_days(days: int):
        try:
            filtered = DB.date_prediction[DB.date_prediction.days_until_next_order == days]
            return filtered['user_id'].tolist()
        except Exception as e:
            print(f"Error in get_users_buying_in_days: {e}")
            return []
