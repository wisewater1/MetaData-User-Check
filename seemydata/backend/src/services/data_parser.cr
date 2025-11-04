require "../models/metadata_point"
require "json"

class DataParser
  def parse_export(export_data : Hash(String, JSON::Any), source : String) : Array(MetadataPoint)
    case source.downcase
    when "meta", "facebook"
      parse_meta_export(export_data)
    when "google"
      parse_google_export(export_data)
    else
      parse_generic_export(export_data)
    end
  end
  
  private def parse_meta_export(data : Hash(String, JSON::Any)) : Array(MetadataPoint)
    metadata_points = [] of MetadataPoint
    timestamp = Time.utc.to_unix_ms
    
    # Parse location history
    if data.has_key?("location_history")
      locations = data["location_history"]
      if locations.is_a?(Array)
        locations.as_a.each do |loc|
          if loc.is_a?(Hash)
            loc_hash = loc.as_h
            metadata_points << MetadataPoint.new(
              "location",
              JSON::Any.new(loc_hash),
              loc_hash["timestamp"]?.as_i64? || timestamp,
              "location"
            )
          end
        end
      end
    end
    
    # Parse ad interests
    if data.has_key?("ad_interests")
      interests = data["ad_interests"]
      if interests.is_a?(Array)
        interests.as_a.each do |interest|
          metadata_points << MetadataPoint.new(
            "ad_interest",
            interest,
            timestamp,
            "behavior"
          )
        end
      end
    end
    
    # Parse contacts
    if data.has_key?("contacts")
      contacts = data["contacts"]
      if contacts.is_a?(Array)
        metadata_points << MetadataPoint.new(
          "contacts",
          JSON::Any.new({"count" => JSON::Any.new(contacts.as_a.size)}),
          timestamp,
          "other"
        )
      end
    end
    
    metadata_points
  end
  
  private def parse_google_export(data : Hash(String, JSON::Any)) : Array(MetadataPoint)
    metadata_points = [] of MetadataPoint
    timestamp = Time.utc.to_unix_ms
    
    # Parse location history (Google Takeout format)
    if data.has_key?("Locations")
      locations = data["Locations"]
      if locations.is_a?(Array)
        locations.as_a.each do |loc|
          metadata_points << MetadataPoint.new(
            "location",
            loc,
            timestamp,
            "location"
          )
        end
      end
    end
    
    # Parse search history
    if data.has_key?("Search History")
      searches = data["Search History"]
      if searches.is_a?(Array)
        searches.as_a.each do |search|
          metadata_points << MetadataPoint.new(
            "search_query",
            search,
            timestamp,
            "behavior"
          )
        end
      end
    end
    
    metadata_points
  end
  
  private def parse_generic_export(data : Hash(String, JSON::Any)) : Array(MetadataPoint)
    metadata_points = [] of MetadataPoint
    timestamp = Time.utc.to_unix_ms
    
    # Generic parsing - look for common patterns
    data.each do |key, value|
      key_lower = key.downcase
      
      if key_lower.includes?("location") && value.is_a?(Array)
        value.as_a.each do |item|
          metadata_points << MetadataPoint.new(
            "location",
            item,
            timestamp,
            "location"
          )
        end
      elsif key_lower.includes?("device") || key_lower.includes?("platform")
        metadata_points << MetadataPoint.new(
          "device_info",
          value,
          timestamp,
          "device"
        )
      elsif key_lower.includes?("behavior") || key_lower.includes?("activity")
        if value.is_a?(Array)
          value.as_a.each do |item|
            metadata_points << MetadataPoint.new(
              "behavior",
              item,
              timestamp,
              "behavior"
            )
          end
        else
          metadata_points << MetadataPoint.new(
            "behavior",
            value,
            timestamp,
            "behavior"
          )
        end
      end
    end
    
    metadata_points
  end
end

