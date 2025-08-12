import csv
import json
import requests
import time
from typing import Dict, List, Optional, Tuple

class RestaurantProcessor:
    def __init__(self):
        self.cuisine_dictionary = self.load_cuisine_dictionary()
        self.cache = {}
        
    def load_cuisine_dictionary(self) -> Dict[str, List[str]]:
        """Load cuisine dictionary from JSON file"""
        try:
            with open('cuisine_dictionary.json', 'r') as f:
                return json.load(f)
        except FileNotFoundError:
            print("Cuisine dictionary not found, using default")
            return {
                "italian": ["pizza", "pasta", "pizzeria"],
                "japanese": ["sushi", "ramen", "udon"],
                "indian": ["biryani", "tandoori", "masala"],
                "mexican": ["taco", "burrito", "taqueria"]
            }
    
    def infer_cuisine(self, restaurant_name: str) -> Tuple[str, str]:
        """
        Infer cuisine using 3-tier fallback:
        1. OSM tags (simulated)
        2. Dish/token hits from cuisine dictionary
        3. Name-based classifier
        """
        name_lower = restaurant_name.lower()
        
        # Tier 2: Check cuisine dictionary tokens
        for cuisine, tokens in self.cuisine_dictionary.items():
            for token in tokens:
                if token.lower() in name_lower:
                    return cuisine, "high"
        
        # Tier 3: Name-based classification
        if "pizza" in name_lower:
            return "italian", "medium"
        elif any(word in name_lower for word in ["sushi", "ramen"]):
            return "japanese", "medium"
        elif any(word in name_lower for word in ["biryani", "indian"]):
            return "indian", "medium"
        elif any(word in name_lower for word in ["taco", "mexican"]):
            return "mexican", "medium"
        elif "burger" in name_lower:
            return "burger", "medium"
        
        return "unknown", "low"
    
    def query_overpass(self, lat: float, lon: float, radius: int = 3500) -> List[Dict]:
        """Query OSM Overpass API for nearby restaurants"""
        cache_key = f"{lat},{lon},{radius}"
        
        if cache_key in self.cache:
            print(f"Using cached result for {cache_key}")
            return self.cache[cache_key]
        
        overpass_url = "http://overpass-api.de/api/interpreter"
        query = f"""
        [out:json][timeout:25];
        (
          node(around:{radius},{lat},{lon})["amenity"~"restaurant|fast_food|cafe"];
          way(around:{radius},{lat},{lon})["amenity"~"restaurant|fast_food|cafe"];
        );
        out tags center;
        """
        
        try:
            print(f"Querying Overpass API for lat={lat}, lon={lon}")
            response = requests.post(overpass_url, data=query, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            results = []
            
            for element in data.get('elements', []):
                if 'tags' in element and 'name' in element['tags']:
                    # Get coordinates
                    if element['type'] == 'node':
                        elem_lat, elem_lon = element['lat'], element['lon']
                    else:
                        elem_lat = element.get('center', {}).get('lat', lat)
                        elem_lon = element.get('center', {}).get('lon', lon)
                    
                    results.append({
                        'name': element['tags']['name'],
                        'cuisine': element['tags'].get('cuisine', ''),
                        'amenity': element['tags'].get('amenity', ''),
                        'lat': elem_lat,
                        'lon': elem_lon,
                        'distance': self.calculate_distance(lat, lon, elem_lat, elem_lon)
                    })
            
            # Cache results for 72 hours (simulated)
            self.cache[cache_key] = results
            
            # Respectful pacing
            time.sleep(2)
            
            return results
            
        except Exception as e:
            print(f"Error querying Overpass API: {e}")
            return []
    
    def calculate_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two points in km (simplified)"""
        import math
        
        # Simplified distance calculation
        dlat = abs(lat1 - lat2)
        dlon = abs(lon1 - lon2)
        
        # Rough conversion: 1 degree ≈ 111 km
        distance = math.sqrt((dlat * 111) ** 2 + (dlon * 111) ** 2)
        return round(distance, 2)
    
    def find_similar_competitors(self, client_cuisine: str, competitors: List[Dict]) -> List[Dict]:
        """Filter competitors by cuisine similarity"""
        similar = []
        
        for comp in competitors:
            similarity_score = 0
            
            # Check OSM cuisine tag
            if comp['cuisine'] and client_cuisine in comp['cuisine'].lower():
                similarity_score += 0.8
            
            # Check name for cuisine tokens
            comp_name_lower = comp['name'].lower()
            if client_cuisine in self.cuisine_dictionary:
                tokens = self.cuisine_dictionary[client_cuisine]
                token_matches = sum(1 for token in tokens if token.lower() in comp_name_lower)
                if token_matches > 0:
                    similarity_score += 0.6 * (token_matches / len(tokens))
            
            # Include if similarity score > 0.5 or within 1km
            if similarity_score > 0.5 or comp['distance'] < 1.0:
                comp['similarity_score'] = similarity_score
                similar.append(comp)
        
        return sorted(similar, key=lambda x: x['similarity_score'], reverse=True)[:10]
    
    def process_restaurants(self, csv_file: str) -> List[Dict]:
        """Process restaurant data from CSV"""
        results = []
        
        # Handle remote CSV file
        if csv_file.startswith('http'):
            try:
                response = requests.get(csv_file)
                response.raise_for_status()
                csv_content = response.text
                reader = csv.DictReader(csv_content.splitlines())
            except Exception as e:
                print(f"Error downloading CSV: {e}")
                return []
        else:
            try:
                with open(csv_file, 'r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
            except FileNotFoundError:
                print(f"Error: CSV file {csv_file} not found")
                return []
        
        for row in reader:
            print(f"Processing: {row['client_name']}")
            
            # Infer cuisine
            cuisine, confidence = self.infer_cuisine(row['client_name'])
            
            # Mock coordinates (in real implementation, would geocode address)
            mock_coords = {
                'New Delhi': (28.6315, 77.2167),
                'Mumbai': (19.0760, 72.8777),
                'Bangalore': (12.9716, 77.5946)
            }
            
            lat, lon = mock_coords.get(row['city'], (28.6315, 77.2167))
            
            # Find competitors
            competitors = self.query_overpass(lat, lon)
            similar_competitors = self.find_similar_competitors(cuisine, competitors)
            
            # Mock ranking (in real implementation, would parse Google results)
            import random
            client_rank = random.randint(1, 8)
            
            # Get top 3 competitors with ranks
            top_competitors = similar_competitors[:3]
            for i, comp in enumerate(top_competitors):
                comp['rank'] = i + 1 if i + 1 != client_rank else i + 2
            
            # Determine email bucket
            if client_rank == 1:
                email_bucket = 'A'
            elif client_rank <= 3:
                email_bucket = 'B'
            else:
                email_bucket = 'C'
            
            result = {
                'client_id': row['client_id'],
                'client_name': row['client_name'],
                'city': row['city'],
                'area': row['area'],
                'top_cuisine': cuisine,
                'client_rank': client_rank,
                'comp_1_name': top_competitors[0]['name'] if len(top_competitors) > 0 else '',
                'comp_1_rank': top_competitors[0]['rank'] if len(top_competitors) > 0 else None,
                'comp_2_name': top_competitors[1]['name'] if len(top_competitors) > 1 else '',
                'comp_2_rank': top_competitors[1]['rank'] if len(top_competitors) > 1 else None,
                'comp_3_name': top_competitors[2]['name'] if len(top_competitors) > 2 else '',
                'comp_3_rank': top_competitors[2]['rank'] if len(top_competitors) > 2 else None,
                'email_bucket': email_bucket
            }
            
            results.append(result)
            
            # Error handling examples
            if not row.get('website_url'):
                print(f"Warning: Missing website for {row['client_name']}")
            
            if not competitors:
                print(f"Warning: No OSM match found for {row['client_name']}")
            
            if len(similar_competitors) == 0:
                print(f"Warning: No similar competitors found for {row['client_name']}")
        
        return results
    
    def export_to_csv(self, results: List[Dict], output_file: str = 'results_output.csv'):
        """Export results to CSV file"""
        if not results:
            print("No results to export")
            return
        
        fieldnames = [
            'client_id', 'client_name', 'city', 'area', 'top_cuisine', 'client_rank',
            'comp_1_name', 'comp_1_rank', 'comp_2_name', 'comp_2_rank', 
            'comp_3_name', 'comp_3_rank', 'email_bucket'
        ]
        
        try:
            with open(output_file, 'w', newline='', encoding='utf-8') as f:
                writer = csv.DictWriter(f, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(results)
            
            print(f"Results exported to {output_file}")
            print(f"Processed {len(results)} restaurants")
            
        except Exception as e:
            print(f"Error exporting to CSV: {e}")

def main():
    """Main processing function"""
    processor = RestaurantProcessor()
    
    # Use remote CSV file
    csv_url = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/data_clients_sample-EpnDQoPQHvcjk4ft4SP5lNuexZhnQr.csv"
    
    print("Starting restaurant processing automation...")
    results = processor.process_restaurants(csv_url)
    
    # Export results
    processor.export_to_csv(results)
    
    # Print summary
    print("\n=== PROCESSING SUMMARY ===")
    print(f"Total restaurants processed: {len(results)}")
    
    bucket_counts = {'A': 0, 'B': 0, 'C': 0}
    for result in results:
        bucket_counts[result['email_bucket']] += 1
    
    print(f"Email bucket distribution:")
    print(f"  Bucket A (Rank #1): {bucket_counts['A']}")
    print(f"  Bucket B (Rank #2-3): {bucket_counts['B']}")
    print(f"  Bucket C (Rank #4+): {bucket_counts['C']}")
    
    print("\nAutomation complete! Check results_output.csv for full results.")

if __name__ == "__main__":
    main()
