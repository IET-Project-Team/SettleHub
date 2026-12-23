# New City Starter (SettleHub) — Entity Relationship Diagram

```mermaid
erDiagram
    CITIES ||--o{ USER_PROFILES : selected_in
    CITIES ||--o{ PROPERTIES : contains
    CITIES ||--o{ ROOMMATE_PROFILES : locates
    CITIES ||--o{ MARKETPLACE_LISTINGS : lists
    CITIES ||--o{ CHECKLIST_TASKS : scopes

    USERS ||--o| USER_PROFILES : has
    USERS ||--o| ROOMMATE_PROFILES : creates
    USERS ||--o{ PROPERTIES : owns
    USERS ||--o{ BOOKING_REQUESTS : sends
    PROPERTIES ||--o{ BOOKING_REQUESTS : receives
    USERS ||--o{ CONNECTION_REQUESTS : sends
    USERS ||--o{ CONNECTION_REQUESTS : receives

    USERS ||--o{ MARKETPLACE_LISTINGS : sells
    MARKETPLACE_LISTINGS ||--o{ BUNDLE_ITEMS : includes
    MARKETPLACE_LISTINGS ||--o{ MARKETPLACE_OFFERS : receives
    BUNDLE_ITEMS ||--o{ MARKETPLACE_OFFERS : requested_in
    USERS ||--o{ MARKETPLACE_OFFERS : makes

    USERS ||--o{ MESSAGES : sends
    USERS ||--o{ MESSAGES : receives
    USERS ||--o{ CHECKLIST_TASKS : tracks
    USERS ||--o{ REPORTS : submits

    USERS {
        bigint user_id PK
        string name
        string email UK
        string role
        string status
    }
    CITIES {
        int city_id PK
        string city_name UK
        string state_name
    }
    USER_PROFILES {
        bigint profile_id PK
        bigint user_id FK
        int city_id FK
        string user_type
        string preferred_area
        int budget_min
        int budget_max
    }
    PROPERTIES {
        bigint property_id PK
        bigint owner_id FK
        int city_id FK
        string area
        decimal rent
        string sharing_type
        string furnished_status
        string status
    }
    ROOMMATE_PROFILES {
        bigint roommate_id PK
        bigint user_id FK
        int city_id FK
        int monthly_budget
        string preferred_area
        string food_pref
        string smoking_pref
        string sleep_schedule
        string gender_pref
    }
    MARKETPLACE_LISTINGS {
        bigint listing_id PK
        bigint seller_id FK
        int city_id FK
        string listing_type
        decimal price
        decimal original_total_value
        date available_until
        boolean open_to_split
        string status
    }
    BUNDLE_ITEMS {
        bigint bundle_item_id PK
        bigint listing_id FK
        string item_name
        string category
        string item_condition
        int quantity
    }
    MARKETPLACE_OFFERS {
        bigint offer_id PK
        bigint listing_id FK
        bigint buyer_id FK
        bigint requested_item_id FK
        decimal offer_amount
        string status
    }
    CHECKLIST_TASKS {
        bigint task_id PK
        bigint user_id FK
        int city_id FK
        string task_name
        string category
        string status
    }
    REPORTS {
        bigint report_id PK
        bigint reporter_id FK
        string target_type
        bigint target_id
        string status
    }
```
