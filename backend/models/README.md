# Models Directory

This directory contains trained machine learning models for the Finance Analyzer backend.

## Current Models

### category_model.pkl
- **Purpose**: Transaction categorization
- **Algorithm**: TF-IDF Vectorizer + Multinomial Naive Bayes
- **Training**: Use the `/train` API endpoint with a CSV file containing `description` and `category` columns
- **Usage**: Automatically loaded by `l5_categorize.py` for transaction categorization
- **Minimum Training Data**: 20 labeled examples

## Training a New Model

1. Prepare a CSV file with two columns:
   - `description`: Transaction description text
   - `category`: Target category label

2. Call the training endpoint:
   ```bash
   curl -X POST "http://localhost:8000/train" \
     -F "csv_path=/path/to/training_labels.csv"
   ```

3. The trained model will be saved as `category_model.pkl` in this directory

## Model Performance

After training, the API returns:
- Number of training samples
- List of learned categories
- Classification report with precision, recall, and F1-scores

## Notes

- Models are loaded lazily (only when needed)
- If no model exists, the system falls back to rule-based categorization
- Model files are gitignored to avoid committing large binary files
- For production, consider storing models in cloud storage (S3, GCS, etc.)
