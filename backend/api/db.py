
import pandas as pd
from pathlib import Path

class DB:
    DATA_DIR = Path(__file__).parent.parent.parent  / 'data'
    
    api_keys = { # (should come from a file)
        "e54d4431-5dab-474e-b71a-0db1fcb9e659": "7oDYjo3d9r58EJKYi5x4E8",
        "5f0c7127-3be9-4488-b801-c7b6415b45e9": "mUP7PpTHmFAkxcQLWKMY8t",
    }

    users = { # (should come from a file)
        "7oDYjo3d9r58EJKYi5x4E8": {
            "name": "Continente",
            "items": 20,
        },
        "mUP7PpTHmFAkxcQLWKMY8t": {
            "name": "Daki",
            "items": 20,
        },
    }

    products = pd.read_csv(DATA_DIR / "products.csv").set_index('product_id').T.to_dict()
    clients_results = (lambda x: x[x.pred_prob >= 0.5])(pd.read_csv(DATA_DIR / "predictions" / "final_predictions.csv")).drop(columns=['pred_prob'])

    date_prediction = pd.read_csv(DATA_DIR / "predictions" / "date_prediction.csv")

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