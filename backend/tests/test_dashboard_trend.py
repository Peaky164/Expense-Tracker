def make_category(client, headers, name, cat_type):
    res = client.post(
        "/categories/", json={"name": name, "type": cat_type}, headers=headers
    )
    assert res.status_code == 200
    return res.json()["id"]


def post_tx(client, headers, cat, amount, date):
    body = {
        "amount": amount,
        "payment_mode": "Cash",
        "category_id": cat,
        "date": date,
    }
    res = client.post("/transactions/", json=body, headers=headers)
    assert res.status_code == 200


def test_month_trend_groups_expenses_by_week(client, auth):
    food = make_category(client, auth, "Food", "expense")
    salary = make_category(client, auth, "Salary", "income")
    post_tx(client, auth, food, 100, "2026-11-02T10:00:00")  # week 1
    post_tx(client, auth, food, 250, "2026-11-20T10:00:00")  # week 3
    post_tx(client, auth, salary, 5000, "2026-11-05T10:00:00")  # income: ignored

    res = client.get("/dashboard/trend", params={"period": "2026-11"}, headers=auth)
    assert res.status_code == 200
    data = res.json()
    assert data["period"] == "2026-11"
    assert data["total_expense"] == 350
    assert len(data["points"]) == 5
    assert data["points"][0] == {"label": "Wk 1", "total": 100}
    assert data["points"][2] == {"label": "Wk 3", "total": 250}
    assert len(data["by_category"]) == 1
    assert data["by_category"][0]["name"] == "Food"
    assert data["by_category"][0]["total"] == 350


def test_year_trend_groups_expenses_by_month(client, auth):
    food = make_category(client, auth, "Food", "expense")
    post_tx(client, auth, food, 100, "2026-01-10T10:00:00")
    post_tx(client, auth, food, 200, "2026-11-10T10:00:00")
    post_tx(client, auth, food, 999, "2025-12-31T10:00:00")  # other year: ignored

    res = client.get("/dashboard/trend", params={"period": "2026"}, headers=auth)
    assert res.status_code == 200
    data = res.json()
    assert data["total_expense"] == 300
    assert len(data["points"]) == 12
    assert data["points"][0] == {"label": "Jan", "total": 100}
    assert data["points"][10] == {"label": "Nov", "total": 200}


def test_trend_rejects_bad_period(client, auth):
    res = client.get("/dashboard/trend", params={"period": "nov-2026"}, headers=auth)
    assert res.status_code == 422