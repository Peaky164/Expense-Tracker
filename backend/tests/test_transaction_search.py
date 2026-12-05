def make_category(client, headers, name, cat_type):
    res = client.post(
        "/categories/", json={"name": name, "type": cat_type}, headers=headers
    )
    assert res.status_code == 200
    return res.json()["id"]


def post_tx(client, headers, cat, amount, description):
    body = {
        "amount": amount,
        "description": description,
        "payment_mode": "Cash",
        "category_id": cat,
    }
    res = client.post("/transactions/", json=body, headers=headers)
    assert res.status_code == 200


def test_search_matches_description_case_insensitive(client, auth):
    food = make_category(client, auth, "Food", "expense")
    post_tx(client, auth, food, 100, "Lunch at Cafe")
    post_tx(client, auth, food, 200, "Dinner")
    post_tx(client, auth, food, 50, "cafe snacks")

    res = client.get("/transactions/", params={"search": "CAFE"}, headers=auth)
    assert res.status_code == 200
    descriptions = sorted(t["description"] for t in res.json())
    assert descriptions == ["Lunch at Cafe", "cafe snacks"]


def test_search_matches_category_name(client, auth):
    food = make_category(client, auth, "Food", "expense")
    travel = make_category(client, auth, "Travel", "expense")
    post_tx(client, auth, food, 100, "Lunch")
    post_tx(client, auth, food, 60, None)
    post_tx(client, auth, travel, 35, "Bus")

    res = client.get("/transactions/", params={"search": "food"}, headers=auth)
    assert res.status_code == 200
    assert sorted(t["amount"] for t in res.json()) == [60, 100]


def test_search_treats_percent_as_plain_text(client, auth):
    food = make_category(client, auth, "Food", "expense")
    post_tx(client, auth, food, 100, "50% off sale")
    post_tx(client, auth, food, 200, "Dinner")

    res = client.get("/transactions/", params={"search": "%"}, headers=auth)
    assert res.status_code == 200
    assert [t["description"] for t in res.json()] == ["50% off sale"]


def test_blank_search_returns_everything(client, auth):
    food = make_category(client, auth, "Food", "expense")
    post_tx(client, auth, food, 100, "Lunch")
    post_tx(client, auth, food, 200, "Dinner")

    res = client.get("/transactions/", params={"search": "   "}, headers=auth)
    assert res.status_code == 200
    assert len(res.json()) == 2