# Genre Reel — Movie Genre Classifier Web App

Paste in a movie plot summary, get the predicted genre back with a confidence
breakdown. Powered by a TF-IDF + Logistic Regression model trained on ~54k
IMDb plot summaries (27 genres).

## Run it

```bash
pip install -r requirements.txt
python3 app.py
```

Then open **http://localhost:5000** in your browser. Stop it with `Ctrl+C`.

## Folder contents

```
genre-reel-webapp/
├── app.py                     ← Flask backend
├── requirements.txt
├── genre_classifier.joblib    ← trained model
├── tfidf_vectorizer.joblib    ← trained TF-IDF vectorizer
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

Everything is self-contained — no external dataset needed to run the app,
since the model is already trained and saved.
