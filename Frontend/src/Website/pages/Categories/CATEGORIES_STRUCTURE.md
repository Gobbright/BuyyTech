# Categories Structure

## 15 Category Pages with Individual Folders

Each category has its own folder with dedicated JSX component file. All pages display 10 products with consistent design.

### Category Files

1. **Computers/** 
   - File: `Computers.jsx`
   - 10 Desktop PC products

2. **Laptops/**
   - File: `Laptops.jsx`
   - 10 Laptop products

3. **ComputerComponents/**
   - File: `ComputerComponents.jsx`
   - 10 CPU, GPU, RAM products

4. **LaptopAccessories/**
   - File: `LaptopAccessories.jsx`
   - 10 Accessory products

5. **StorageDevices/**
   - File: `StorageDevices.jsx`
   - 10 SSD, HDD, Memory products

6. **NetworkingDevices/**
   - File: `NetworkingDevices.jsx`
   - 10 Router, Switch, Cable products

7. **MonitorsDisplays/**
   - File: `MonitorsDisplays.jsx`
   - 10 Monitor display products

8. **PrintersScanners/**
   - File: `PrintersScanners.jsx`
   - 10 Printer, Scanner products

9. **CCTVSecuritySystems/**
   - File: `CCTVSecuritySystems.jsx`
   - 10 Camera, Security products

10. **MobileTabletAccessories/**
    - File: `MobileTabletAccessories.jsx`
    - 10 Phone, Tablet Accessory products

11. **AudioEntertainment/**
    - File: `AudioEntertainment.jsx`
    - 10 Headphone, Speaker products

12. **GamingAccessories/**
    - File: `GamingAccessories.jsx`
    - 10 Gaming peripherals

13. **SmartDevices/**
    - File: `SmartDevices.jsx`
    - 10 Smart home products

14. **PowerBackup/**
    - File: `PowerBackup.jsx`
    - 10 UPS, Power bank products

15. **OfficeEssentials/**
    - File: `OfficeEssentials.jsx`
    - 10 Office equipment products

## Features

✅ Each page displays 10 products
✅ Uses ProductCard component for consistent styling
✅ Back to Home button navigation
✅ Load More button for pagination
✅ Responsive grid layout (5 columns desktop, 2 mobile)
✅ Individual folder organization for easy maintenance

## Usage

Import categories from index:
```javascript
import { Computers, Laptops, ComputerComponents } from './Categories'
```

Or import specific category directly:
```javascript
import Computers from './Categories/Computers/Computers'
```
