# BubbleCard Module Development Reference

**Version:** 2.0.0  
**Last Updated:** November 7, 2025  
**Author:** KingNutshell

---

## Table of Contents

1. [Introduction](#introduction)
2. [Module Structure](#module-structure)
3. [YAML Formatting Standards](#yaml-formatting-standards) ⭐ **NEW**
4. [Basic YAML Structure](#basic-yaml-structure)
5. [Preventing Double Execution](#preventing-double-execution)
6. [Accessing Configuration Values](#accessing-configuration-values)
7. [Entity Connections](#entity-connections)
8. [Editor Schema - Complete Reference](#editor-schema---complete-reference) ⭐ **ENHANCED**
9. [Best Practices](#best-practices)
10. [Common Patterns](#common-patterns)
11. [Examples](#examples)
12. [Advanced Patterns from Real Modules](#advanced-patterns-from-real-modules)
13. [Additional Example Module Techniques](#additional-example-module-techniques)
14. [Quick Reference Cheat Sheet](#quick-reference-cheat-sheet)
15. [Development Workflow](#development-workflow)
16. [Troubleshooting Guide](#troubleshooting-guide)
17. [Testing Checklist](#testing-checklist)
18. [Code Snippets Library](#code-snippets-library)
19. [Important Notes from Official Documentation](#important-notes-from-official-documentation)
20. [Additional Resources](#additional-resources)
21. [Version History](#version-history)

---

## Introduction

BubbleCard modules allow you to save, reuse, and share custom styles and templates across all your Bubble Cards. Modules can add actual features using the default Home Assistant form options directly in the Bubble Card editor.

### What Can Modules Do?

- **Add custom styling** to any card type
- **Create new features** with editor configuration
- **Apply globally** to all cards or specific card types
- **Share with the community** via the Module Store
- **Reuse code** across multiple cards

### Module Types

1. **CSS/Styling Modules** - Pure CSS customization
2. **JavaScript Modules** - Dynamic functionality
3. **JS+Editor Modules** - Custom features with configuration UI

---

## YAML Formatting Standards

**⚠️ CRITICAL:** Module Store auto-update parser requires strict YAML formatting. Follow these rules exactly.

### Rule 1: Module Properties - 2-Space Indentation

All top-level module properties must use **2 spaces** for indentation:

```yaml
module_id:
  name: "Module Name"          # 2 spaces
  version: "v1.0.0"            # 2 spaces
  creator: "Your Name"         # 2 spaces
  link: "https://..."          # 2 spaces
  supported:                   # 2 spaces
    - button                   # 4 spaces (nested array)
    - cover
  description: |               # 2 spaces
    Plain text description     # 4 spaces (literal block content)
  code: |                      # 2 spaces
    CSS or JavaScript code     # 4-6 spaces (see Rule 2)
  editor:                      # 2 spaces
    - type: expandable         # 4 spaces (nested array)
```

**❌ WRONG:**
```yaml
module_id:
    name: "Module Name"        # 4 spaces - WRONG!
    code: |
        JavaScript code        # 8+ spaces - WRONG!
```

### Rule 2: Code Block Indentation - 4-6 Spaces

JavaScript code inside `code: |` block should use **4-6 spaces** (typically 6):

```yaml
code: |
  ${(() => {                   # 2 spaces (base literal block indent)
      // Module code           # 6 spaces total (2 + 4 indent)
      const config = this.config?.module_id || {};
      
      if (card.dataset.applied) return;
      card.dataset.applied = 'true';
      
      // Your logic here
      const value = config.setting || 'default';
  })()}                        # 2 spaces (align with opening)
```

**Breakdown:**
- `code: |` - Property declaration (2 spaces from module_id)
- `${(() => {` - Start of template literal (2 spaces - literal block base)
- `    // Code` - JavaScript content (6 spaces total = 2 base + 4 code indent)
- `})()}` - Closing (2 spaces - align with opening)

**❌ WRONG - Inconsistent Indentation:**
```yaml
code: |
  ${(() => {
        const x = 1;           # 8 spaces - inconsistent!
      const y = 2;             # 6 spaces - inconsistent!
          const z = 3;         # 10 spaces - inconsistent!
  })()}
```

**✅ CORRECT - Consistent 6-Space Indentation:**
```yaml
code: |
  ${(() => {
      const x = 1;             # 6 spaces
      const y = 2;             # 6 spaces
      const z = 3;             # 6 spaces
  })()}
```

### Rule 3: Editor Schema - 2-Space Indentation

Editor schema always uses **2 spaces** per nesting level:

```yaml
editor:                        # 2 spaces from module_id
  - type: expandable           # 4 spaces (array item)
    title: "Section"           # 4 spaces (same level)
    schema:                    # 4 spaces
      - name: field_name       # 6 spaces (nested array)
        label: "Label"         # 8 spaces (object properties)
        selector:              # 8 spaces
          number:              # 10 spaces
            min: 0             # 12 spaces
            max: 100           # 12 spaces
```

**❌ WRONG - 4-Space Editor Indent:**
```yaml
editor:
    - type: expandable         # 4 spaces - WRONG! Should be 4 from module_id (2+2)
        title: "Section"       # 8 spaces - WRONG!
```

### Rule 4: Description Format - Plain Text Only

**Module Store parser cannot handle HTML in description field!**

**❌ WRONG - HTML Tags:**
```yaml
description: |
  <p>This module transforms...</p>
  <h3>Features:</h3>
  <ul>
    <li>Feature 1</li>
  </ul>
```

**✅ CORRECT - Plain Text with Markdown-style:**
```yaml
description: |
  This module transforms Bubble Cards into ring tiles.
  
  Features:
  - Feature 1: Description
  - Feature 2: Description
  
  Usage:
  1. Select entity
  2. Configure ring type
  3. Adjust colors
```

**✅ ALSO CORRECT - Compact Plain Text:**
```yaml
description: |
  Ring Tile Mod - Transforms cards into gauge visualizations.
  Configure entity, ring type (Open/Closed), min/max values, colors, and indicators.
```

### Rule 5: Closing Brackets Alignment

JavaScript closing brackets must align with opening:

**✅ CORRECT:**
```yaml
code: |
  ${(() => {                   # 2 spaces
      // Code here             # 6 spaces
      if (something) {
          doThis();            # 10 spaces
      }
  })()}                        # 2 spaces - ALIGNS with opening
```

**❌ WRONG:**
```yaml
code: |
  ${(() => {                   # 2 spaces
      // Code
      })()}                    # 6 spaces - WRONG! Should be 2
```

### Rule 6: Module Key Naming

Module key must be unique and match your module's purpose:

**✅ CORRECT:**
```yaml
ring_tile_mod:                 # Descriptive, snake_case
  name: "Ring Tile Mod"

entity_name_builder:           # Clear purpose
  name: "Entity Name Builder"

pin_lock_mod:                  # Unique identifier
  name: "PIN Lock Module"
```

**❌ WRONG:**
```yaml
ring_tile_mod:                 # Module key
  name: "Entity Builder"       # Copy/paste error - wrong module!

my_module:                     # Too generic
  name: "My Module"

module1:                       # Non-descriptive
  name: "Module 1"
```

### Rule 7: Supported Cards Format

Use specific card types, NOT "all":

**✅ CORRECT:**
```yaml
supported:
  - button
  - cover
  - climate
  - media-player
```

**❌ WRONG:**
```yaml
supported:
  - all                        # Causes Module Store issues!
```

### Pre-Submission Checklist

Before publishing or updating a module, verify:

- [ ] **Indentation:**
  - [ ] Module properties: 2 spaces
  - [ ] JavaScript code: 6 spaces (consistent throughout)
  - [ ] Editor schema: 2 spaces per level
  - [ ] Closing `})()}`: 2 spaces (aligned with opening)

- [ ] **Description:**
  - [ ] Plain text only (no HTML tags)
  - [ ] Clear feature list
  - [ ] Usage instructions included

- [ ] **Structure:**
  - [ ] Unique module key (snake_case)
  - [ ] Module key matches module purpose
  - [ ] `supported:` lists specific card types (not "all")
  - [ ] All required properties present (name, version, creator, code)

- [ ] **Code Quality:**
  - [ ] Consistent indentation (no mixing 4/6/8 spaces)
  - [ ] No leftover HTML from copy/paste
  - [ ] Closing brackets properly aligned
  - [ ] Template literal wrapping correct: `${(() => { })()}`

### Common Formatting Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| HTML in description | Parser fails | Convert to plain text |
| 8-space code indent | Inconsistent | Change to 6 spaces |
| 4-space editor indent | Parser fails | Change to 2 spaces |
| Misaligned `})()}` | Syntax error | Align to 2 spaces |
| Wrong module key | Update fails | Use unique, descriptive key |
| `supported: - all` | Parser issues | List specific types |
| Mixed indentation | Unpredictable | Use consistent spacing |

### Visual Indentation Guide

```yaml
module_id:                                    # Module root
  name: "Module"                              # 2 spaces
  version: "v1.0.0"                           # 2 spaces
  supported:                                  # 2 spaces
    - button                                  # 4 spaces (2+2 for array)
  description: |                              # 2 spaces
    Plain text description here               # 4 spaces (2+2 for literal content)
  code: |                                     # 2 spaces
    ${(() => {                                # 2 spaces (literal block base)
        const config = this.config || {};     # 6 spaces (2+4 code indent)
        
        if (card.dataset.applied) return;     # 6 spaces
        card.dataset.applied = 'true';        # 6 spaces
        
        if (config.enabled) {                 # 6 spaces
            doSomething();                    # 10 spaces (6+4 nested)
        }                                     # 6 spaces
    })()}                                     # 2 spaces (align with opening)
  editor:                                     # 2 spaces
    - type: expandable                        # 4 spaces (2+2 for array)
      title: "Settings"                       # 4 spaces (same level)
      schema:                                 # 4 spaces
        - name: enabled                       # 6 spaces (4+2 for nested array)
          label: "Enable"                     # 8 spaces (6+2 for properties)
          selector:                           # 8 spaces
            boolean: {}                       # 10 spaces (8+2)
```

**Key Points:**
- Each nesting level adds 2 spaces
- JavaScript code uses 4 spaces INSIDE the template (total 6 from margin)
- Array items (`-`) are indented same as parent + 2
- Object properties are indented same as parent + 2

---

## Module Structure

Every BubbleCard module follows this YAML structure:

```yaml
module_id:
  name: "Module Name"
  version: "v1.0.0"
  creator: "Your Name"
  link: "https://github.com/..."  # Optional
  
  supported:
    - button
    - climate
    - cover
    # ... or use 'all'
  
  # Optional: Exclude specific card types
  unsupported:
    - separator
    - horizontal-buttons-stack
  
  description: |
    HTML description shown in the editor.
    Can include examples and usage instructions.
  
  code: |
    CSS and/or JavaScript code here
  
  editor:
    # Editor schema (optional)
    - name: field_name
      label: "Field Label"
      selector:
        type: {}
```

### Required Properties

| Property | Type | Description |
|----------|------|-------------|
| `module_id` | string | Unique identifier (use snake_case) |
| `name` | string | Display name in the editor |
| `version` | string | Version number (e.g., "v1.0.0") |
| `creator` | string | Your name or username |
| `supported` | array | Card types or `["all"]` |
| `code` | string | CSS/JS code block |

### Optional Properties

| Property | Type | Description |
|----------|------|-------------|
| `link` | string | GitHub discussion or documentation URL |
| `unsupported` | array | Card types to exclude |
| `description` | string | HTML description with usage examples |
| `editor` | array | Configuration schema for the module |

---

## Basic YAML Structure

### Minimal Module (CSS Only)

```yaml
my_custom_style:
  name: "My Custom Style"
  version: "v1.0.0"
  creator: "YourName"
  supported:
    - button
  description: |
    A simple styling module.
  code: |
    .bubble-button-card-container {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
    }
```

### Module with JavaScript

```yaml
dynamic_icon:
  name: "Dynamic Icon"
  version: "v1.0.0"
  creator: "YourName"
  supported:
    - all
  description: |
    Changes icon based on state.
  code: |
    ${(() => {
        const entity = this.config.entity;
        const state = hass.states[entity];
        
        if (state && state.state === 'on') {
            const icon = card.querySelector('.bubble-icon');
            if (icon) {
                icon.setAttribute('icon', 'mdi:lightbulb-on');
            }
        }
    })()}
```

---

## Preventing Double Execution

**Critical:** Always prevent your module from running multiple times on the same card.

### Method 1: Using dataset Flag (Recommended)

```javascript
${(() => {
    // Check if module already applied
    if (card.dataset.myModuleApplied) return;
    card.dataset.myModuleApplied = 'true';
    
    // Your module code here
})()}
```

### Method 2: With Timestamp Check

```javascript
${(() => {
    if (card.dataset.myModuleApplied) {
        const lastInit = parseInt(card.dataset.myModuleInitTime || '0');
        const timeSinceInit = Date.now() - lastInit;
        
        // Skip if less than 5 seconds
        if (timeSinceInit < 5000) return;
    }
    
    card.dataset.myModuleApplied = 'true';
    card.dataset.myModuleInitTime = String(Date.now());
    
    // Your module code here
})()}
```

### Method 3: Settings-Based Re-execution

For modules that need to update when settings change:

```javascript
${(() => {
    const settings = this.config?.my_module || {};
    
    // Create unique key from settings
    const settingsKey = JSON.stringify({
        option1: settings.option1,
        option2: settings.option2
    });
    
    // Only re-run if settings changed
    if (card.dataset.myModuleSettings === settingsKey) return;
    card.dataset.myModuleSettings = settingsKey;
    
    // Your module code here
})()}
```

### Why This Matters

Without double-execution prevention:
- ❌ Multiple event listeners attached
- ❌ Timers created multiple times
- ❌ Memory leaks
- ❌ Unexpected behavior
- ❌ Performance issues

---

## Accessing Configuration Values

### Configuration Structure

Module settings are accessed via:
```javascript
this.config.module_id?.field_name
```

### Example with Editor

```yaml
my_module:
  name: "Color Customizer"
  version: "v1.0.0"
  creator: "YourName"
  supported: ["all"]
  code: |
    ${(() => {
        const settings = this.config?.my_module || {};
        const color = settings.color || 'blue';
        const size = settings.size || 24;
        
        const icon = card.querySelector('.bubble-icon-container');
        if (icon) {
            icon.style.background = `var(--${color}-color)`;
            icon.style.setProperty('--mdc-icon-size', `${size}px`);
        }
    })()}
  editor:
    - name: color
      label: "Icon Color"
      selector:
        ui_color: {}
    - name: size
      label: "Icon Size"
      selector:
        number:
          min: 16
          max: 48
          unit_of_measurement: "px"
```

### Using Optional Chaining

Always use `?.` to safely access nested properties:

```javascript
// ✅ Good - won't error if config is missing
const value = this.config?.my_module?.setting || defaultValue;

// ❌ Bad - will error if config is undefined
const value = this.config.my_module.setting || defaultValue;
```

### Provide Defaults

```javascript
const getSetting = (key, fallback) => {
    const settings = this.config?.my_module || {};
    return settings[key] !== undefined ? settings[key] : fallback;
};

const color = getSetting('color', 'blue');
const enabled = getSetting('enabled', true);
```

---

## Entity Connections

### Accessing Entity State

```javascript
const entityId = this.config.entity;
const state = hass.states[entityId];

if (state) {
    console.log('State:', state.state);
    console.log('Attributes:', state.attributes);
}
```

### Reading Attributes

```javascript
// Direct attribute access
const brightness = state.attributes.brightness;
const temperature = state.attributes.temperature;

// With fallback
const battery = state.attributes?.battery_level || 0;
```

### Entity Configuration Patterns

#### Simple String Format

```javascript
const entityId = 'sensor.temperature';
const state = hass.states[entityId];
const value = parseFloat(state.state) || 0;
```

#### Object Format with Attribute

```javascript
// Configuration: { entity: 'climate.thermostat', attribute: 'current_temperature' }
const getEntityValue = (entityConfig) => {
    let entityId, attribute;
    
    if (typeof entityConfig === 'string') {
        entityId = entityConfig;
    } else if (typeof entityConfig === 'object' && entityConfig !== null) {
        entityId = entityConfig.entity;
        attribute = entityConfig.attribute;
    }
    
    const state = hass.states[entityId];
    if (!state) return 0;
    
    const value = attribute && state.attributes?.[attribute] !== undefined
        ? state.attributes[attribute]
        : state.state;
    
    return parseFloat(value) || 0;
};
```

#### Advanced: Full Object Configuration Support

Support both string and object configurations with additional metadata:

```javascript
// Helper: Get entity state
const getEntityState = (entityId) => entityId && this._hass?.states?.[entityId] || null;

// Enhanced entity value getter with full object support
const getEntityValue = (entityConfig, fallbackAttribute = null) => {
    let entityId, attribute;
    
    // Handle different input formats
    if (typeof entityConfig === 'string') {
        entityId = entityConfig;
        attribute = fallbackAttribute;
    } else if (typeof entityConfig === 'object' && entityConfig !== null) {
        entityId = entityConfig.entity;
        attribute = entityConfig.attribute || fallbackAttribute;
    } else {
        return 0;
    }
    
    const state = getEntityState(entityId);
    if (!state) return 0;
    
    const value = attribute && state.attributes?.[attribute] !== undefined ? 
        state.attributes[attribute] : state.state;
    return parseFloat(value) || 0;
};

// Enhanced entity configuration resolver
const resolveEntityConfig = (entityConfig) => {
    if (typeof entityConfig === 'string') {
        return { entity: entityConfig, attribute: null };
    } else if (typeof entityConfig === 'object' && entityConfig !== null) {
        return {
            entity: entityConfig.entity,
            attribute: entityConfig.attribute || null,
            device_class: entityConfig.device_class || null,
            unit_of_measurement: entityConfig.unit_of_measurement || null
        };
    }
    return { entity: null, attribute: null };
};

// Usage examples:
const value1 = getEntityValue('sensor.temperature');
const value2 = getEntityValue({ entity: 'climate.thermostat', attribute: 'current_temperature' });
const value3 = getEntityValue({ 
    entity: 'sensor.battery',
    attribute: 'voltage',
    device_class: 'voltage',
    unit_of_measurement: 'V'
});
```

### Unit Detection

```javascript
const getEntityUnit = (entityId) => {
    const state = hass.states[entityId];
    if (!state) return '';
    
    // Check unit_of_measurement attribute
    if (state.attributes?.unit_of_measurement) {
        return state.attributes.unit_of_measurement;
    }
    
    // Fallback based on device_class
    const deviceClass = state.attributes?.device_class;
    switch (deviceClass) {
        case 'battery': return '%';
        case 'temperature': return '°C';
        case 'humidity': return '%';
        case 'power': return 'W';
        case 'energy': return 'kWh';
        default: return '';
    }
};
```

#### Enhanced Unit Detection with Priority System

From Ring Tile module - supports explicit configuration override:

```javascript
// Enhanced unit detection with object config support
const getEntityUnit = (entityConfig) => {
    const config = resolveEntityConfig(entityConfig); // From previous pattern
    if (!config.entity) return '';
    
    const entityState = getEntityState(config.entity);
    if (!entityState) return '';
    
    // Priority 1: Explicit unit from config object
    if (config.unit_of_measurement) {
        return config.unit_of_measurement;
    }
    
    // Priority 2: Entity's unit_of_measurement attribute
    if (entityState.attributes?.unit_of_measurement) {
        return entityState.attributes.unit_of_measurement;
    }
    
    // Priority 3: Smart inference based on explicit device_class from config
    if (config.device_class) {
        switch (config.device_class) {
            case 'battery': return '%';
            case 'humidity': return '%';
            case 'temperature': return '°C';
            case 'pressure': return 'hPa';
            case 'power': return 'W';
            case 'energy': return 'kWh';
            case 'voltage': return 'V';
            case 'current': return 'A';
            case 'illuminance': return 'lx';
            case 'signal_strength': return 'dBm';
            case 'data_rate': return 'Mbps';
            case 'frequency': return 'Hz';
            default: return '';
        }
    }
    
    // Priority 4: Fallback to entity's device_class
    const deviceClass = entityState.attributes?.device_class;
    if (deviceClass) {
        switch (deviceClass) {
            case 'battery': return '%';
            case 'humidity': return '%';
            case 'temperature': return '°C';
            case 'pressure': return 'hPa';
            case 'power': return 'W';
            case 'energy': return 'kWh';
            case 'voltage': return 'V';
            case 'current': return 'A';
            case 'illuminance': return 'lx';
            default: return '';
        }
    }
    
    return '';
};

// Usage examples:
const unit1 = getEntityUnit('sensor.temperature'); // Uses entity attributes
const unit2 = getEntityUnit({ 
    entity: 'sensor.custom', 
    unit_of_measurement: 'custom_unit' 
}); // Returns 'custom_unit'
const unit3 = getEntityUnit({ 
    entity: 'sensor.voltage', 
    device_class: 'voltage' 
}); // Returns 'V'
```

### Watching Entity Changes

BubbleCard automatically updates when entity states change. Your module code runs on each update.

---

## Editor Schema - Complete Reference

**⚠️ CRITICAL:** Editor schema must follow strict 2-space indentation for Module Store compatibility.

**Official Source:** https://github.com/Clooos/Bubble-Card/blob/main/src/modules/editor-schema-docs.md

### Key Information

- ✅ BubbleCard supports **30+ selector types** from Home Assistant
- ✅ Also supports **legacy type-based fields** (type: string, integer, etc.)
- ✅ **Advanced layouts**: Grid and Expandable sections
- ⚠️ **Not all selectors have been tested** - some may not work correctly

The editor schema defines the configuration UI for your module.

### Editor Formatting Rules

#### Rule 1: Always Use 2-Space Indentation

```yaml
editor:                        # Base (2 spaces from module_id)
  - type: expandable           # 4 spaces (array item)
    title: "Section"           # 4 spaces (property at same level)
    icon: mdi:cog              # 4 spaces
    expanded: true             # 4 spaces
    schema:                    # 4 spaces
      - name: field_name       # 6 spaces (nested array item)
        label: "Label"         # 8 spaces (field property)
        description: "Help"    # 8 spaces
        selector:              # 8 spaces
          number:              # 10 spaces (selector type)
            min: 0             # 12 spaces (selector config)
            max: 100           # 12 spaces
        default: 50            # 8 spaces
```

**❌ WRONG - 4-Space Indentation:**
```yaml
editor:
    - type: expandable         # 4 spaces - WRONG!
        title: "Section"       # 8 spaces - WRONG!
```

#### Rule 2: Field Structure

Every editor field must have this structure:

```yaml
- name: field_name             # Required - config key
  label: "User-Visible Label"  # Required - shown in UI
  description: "Help text"     # Optional - extra info
  selector:                    # Required - input type
    selector_type:             # Required - boolean, number, etc.
      option: value            # Optional - selector-specific config
  default: value               # Optional - default value
```

#### Rule 3: Expandable Section Structure

```yaml
- type: expandable             # Type declaration
  title: "Section Title"       # Required - section header
  icon: mdi:icon-name          # Optional - header icon
  expanded: true               # Optional - default state (true/false)
  schema:                      # Required - fields in this section
    - name: field1             # Nested field (add 2 spaces)
      label: "Field 1"
      selector:
        boolean: {}
```

#### Rule 4: Nested Expandables

You can nest expandables inside expandables:

```yaml
editor:
  - type: expandable                    # 4 spaces (level 1)
    title: "Main Section"
    schema:
      - type: expandable                # 6 spaces (level 2)
        title: "Sub-Section"
        schema:
          - name: nested_field          # 8 spaces (level 3)
            label: "Nested Field"       # 10 spaces
            selector:                   # 10 spaces
              text: {}                  # 12 spaces
```

**Indentation Pattern:**
- Level 1 expandable: 4 spaces (editor array item)
- Level 1 schema: 6 spaces
- Level 2 expandable: 6 spaces (nested in schema)
- Level 2 schema: 8 spaces
- Fields in level 2: 8 spaces
- Field properties: 10 spaces

### Editor Structure Formats

#### Format 1: Settings (Flat List)

```yaml
editor:
  settings:                             # Alternative to expandable
    - name: field1
      label: "Field 1"
      selector:
        boolean: {}
    - name: field2
      label: "Field 2"
      selector:
        number:
          min: 0
          max: 100
```

**When to use:**
- Simple modules with 3-5 options
- No need for logical grouping
- Faster to write

**When NOT to use:**
- Complex modules with many options
- Need to organize related fields
- Want collapsible sections

#### Format 2: Expandable Sections (Recommended)

```yaml
editor:
  - type: expandable
    title: "Section Title"
    icon: mdi:cog  # Optional icon for the section
    expanded: true  # or false
    schema:
      - name: field_name
        label: Field Label
        description: Optional description text  # Optional
        selector:
          select:
            options: []
        default: "value"  # Optional
```

**Features:**
- Collapsible sections
- `icon:` adds icon to section header (e.g., `mdi:playlist-edit`)
- `expanded: true/false` controls default state
- `description:` adds help text below field
- `default:` sets default value
- Supports nested fields in `schema:`
- **Can nest expandable inside expandable!**

**Common icons:**
- `mdi:playlist-edit` - For configuration sections
- `mdi:border-radius` - For sub-sections
- `mdi:cog` - For settings
- `mdi:numeric-1-circle` - For numbered sections

#### Format 3: Constant Labels (Info Text)

```yaml
editor:
  - type: constant
    label: "This is informational text shown to the user"
```

**Purpose:** 
- Show instructions or explanations
- No user input
- Can be placed anywhere in schema
- Great for section descriptions

### Supported Selectors - Complete List

#### ✅ Confirmed Working Selectors

### Basic Field Types

##### 1. ENTITY SELECTOR

```yaml
- name: target_entity
  label: "Target Entity"
  selector:
    entity: {}
    # With domain filter:
    # entity:
    #   domain: cover
```

**Output:** Entity ID string (e.g., `"sensor.temperature"`)

##### 2. SELECT SELECTOR

```yaml
- name: theme
  label: "Color Theme"
  default: "blue"
  selector:
    select:
      options:
        - value: "blue"
          label: "Blue"
        - value: "red"
          label: "Red"
```

**Output:** Selected value string

**Notes:**
- Supports value/label pairs
- Used extensively in ring_tile_mod

##### 3. NUMBER SELECTOR

```yaml
- name: opacity
  label: "Opacity"
  default: 50
  selector:
    number:
      min: 0
      max: 100
      step: 1
      unit_of_measurement: "°"  # Optional
      mode: box  # or "slider" - controls UI display
```

**Output:** Number value

**Variations:**
```yaml
# Simple (no min/max)
number:
  step: 1

# With range
number:
  min: 0
  max: 360
  step: 15
  unit_of_measurement: "°"

# Decimal steps
number:
  min: 1.0
  max: 3.0
  step: 0.1
```

##### 4. BOOLEAN SELECTOR

```yaml
- name: enabled
  label: "Enable Feature"
  default: true
  selector:
    boolean: {}
```

**Output:** `true` or `false`

##### 5. ICON SELECTOR

```yaml
- name: custom_icon
  label: "Custom Icon"
  default: "mdi:home"
  selector:
    icon: {}
```

**Output:** Icon string (e.g., `"mdi:temperature-celsius"`)

##### 6. COLOR_RGB SELECTOR

```yaml
- name: background_color
  label: "Background Color"
  selector:
    color_rgb: {}
  default: "var(--primary-color)"
```

**Output:** RGB array `[255, 0, 0]` or CSS variable string `"var(--primary-color)"`

**Notes:**
- Can accept CSS variables as default
- Used for ring color in ring_tile_mod

#### Text Input

##### 7. TEXT SELECTOR

```yaml
- name: title
  label: "Title"
  selector:
    text: {}
```

#### Number Input

```yaml
- name: opacity
  label: "Opacity"
  default: 50
  selector:
    number:
      min: 0
      max: 100
      step: 5
      mode: slider
      unit_of_measurement: "%"
```

#### Boolean Toggle

```yaml
- name: enabled
  label: "Enable Feature"
  default: true
  selector:
    boolean: {}
```

#### Select Dropdown

```yaml
- name: theme
  label: "Color Theme"
  default: "blue"
  selector:
    select:
      options:
        - label: "Blue"
          value: "blue"
        - label: "Red"
          value: "red"
        - label: "Green"
          value: "green"
```

#### Icon Picker

```yaml
- name: custom_icon
  label: "Custom Icon"
  default: "mdi:home"
  selector:
    icon: {}
```

#### Color Picker

```yaml
- name: background_color
  label: "Background Color"
  selector:
    ui_color:
      include_none: true
```

### Expandable Sections

```yaml
editor:
  - type: expandable
    title: "Basic Settings"
    icon: mdi:cog
    expanded: true
    schema:
      - name: option1
        label: "Option 1"
        selector:
          text: {}
  
  - type: expandable
    title: "Advanced Settings"
    icon: mdi:tune
    expanded: false
    schema:
      - name: option2
        label: "Option 2"
        selector:
          number:
            min: 0
            max: 100
```

### Object Selector (Multiple Items)

Perfect for lists of items like name parts or badges:

```yaml
- name: name_parts
  label: "Name Parts"
  selector:
    object:
      fields:
        type:
          label: "Part Type"
          selector:
            select:
              options:
                - value: "Floor"
                  label: "Floor"
                - value: "Area"
                  label: "Area"
                - value: "Entity"
                  label: "Entity Name"
      label_field: type
      multiple: true
```

### Entity Selector

```yaml
- name: target_entity
  label: "Target Entity"
  selector:
    entity:
      filter:
        domain: light
```

**Output:** Entity ID string

##### 8. TEXT SELECTOR (Advanced)

**Output:** String

**Special TEXT variants:**
```yaml
# Color input (hex color as text)
text:
  type: color

# Multiline text
text:
  multiline: true

# Email validation
text:
  type: email
```

##### 9. ACTION SELECTOR

```yaml
- name: custom_action
  label: "Custom Action"
  selector:
    action: {}
```

**Output:** Action configuration object

**Usage:** Define custom actions for dropdown items or buttons

##### 10. OBJECT SELECTOR (Advanced)

```yaml
- name: dropdown_items
  label: "Configure Items"
  selector:
    object:
      fields:
        position:
          label: "Position"
          selector:
            number:
              min: 1
              max: 100
        name:
          label: "Name"
          selector:
            text: {}
        icon:
          label: "Icon"
          selector:
            icon: {}
      label_field: name                 # Which field shows as title
      description_field: position       # Which field shows as subtitle
      multiple: true                    # Enable list mode (add/remove items)
```

**Output:** Object or Array of objects

**Features:**
- Complex nested field configuration
- `fields:` defines the structure
- `label_field:` determines which field shows as title in UI
- `description_field:` shows secondary info
- `multiple: true` creates a list editor with add/remove buttons

**Perfect for:** Lists of name parts, badges, dropdown items, custom elements

### Condition Selector

```yaml
- name: conditions
  label: "Show When"
  selector:
    condition: {}
```

**Output:** Condition configuration object

Usage in code:
```javascript
const config = this.config?.my_module?.element;
if (!config?.condition || checkConditionsMet([].concat(config.condition), hass)) {
    // Condition met, show element
}
```

### ❌ NOT Supported Selectors

The following Home Assistant selectors are **NOT supported** in BubbleCard modules:

- ❌ `addon` - Add-on selector (HAOS only)
- ❌ `area` - Area picker with filters
- ❌ `assist_pipeline` - Assist pipeline selector
- ❌ `attribute` - Entity attribute selector
- ❌ `backup_location` - Backup location picker (HAOS only)
- ❌ `color_temp` - Color temperature slider
- ❌ `config_entry` - Config entry selector
- ❌ `conversation_agent` - Conversation agent picker
- ❌ `country` - Country selector
- ❌ `date` - Date picker
- ❌ `datetime` - Date & time picker
- ❌ `device` - Device picker with filters
- ❌ `duration` - Duration input (days/hours/minutes/seconds)
- ❌ `floor` - Floor picker with filters
- ❌ `label` - Label selector
- ❌ `language` - Language selector
- ❌ `location` - Map location picker with radius
- ❌ `media` - Media selector
- ❌ `qr_code` - QR code display
- ❌ `state` - Entity state selector
- ❌ `statistic` - Statistic ID selector
- ❌ `target` - Target selector (entity/device/area)
- ❌ `template` - Jinja2 template editor
- ❌ `theme` - Theme selector
- ❌ `time` - Time picker
- ❌ `trigger` - Trigger editor

### Complete Editor Examples

#### Example 1: Flat Settings Format

```yaml
editor:
  settings:
    - name: test_mode
      label: Test Mode (no entity needed)
      selector:
        boolean: {}
    - name: test_position
      label: Test Position (0 = open, 100 = closed)
      selector:
        number:
          min: 0
          max: 100
          step: 1
    - name: entity
      label: Cover Entity
      selector:
        entity:
          domain: cover
```

#### Example 2: Expandable Sections Format

```yaml
editor:
  - type: expandable
    title: "Basic Configuration"
    expanded: true
    schema:
      - name: ring_entity
        label: Ring Entity (Entity shown in Ring)
        selector:
          entity: {}
      - name: ring_type
        label: Ring Type
        selector:
          select:
            options:
              - value: "open"
                label: "Open (270°)"
              - value: "closed"
                label: "Closed (360°)"
        default: "closed"
      - name: min
        label: Minimum Value
        selector:
          number:
            step: 1
        default: 0

  - type: expandable
    title: "Advanced Settings"
    expanded: false
    schema:
      - name: ring_color
        label: Ring Color
        selector:
          color_rgb: {}
        default: "var(--primary-color)"
      - name: hide_icon
        label: Hide Original Icon
        selector:
          boolean: {}
        default: false
      - name: icon
        label: Custom Icon
        description: Override entity icon (e.g., mdi:temperature-celsius)
        selector:
          icon: {}
```

#### Example 3: Advanced - Object Selector with Multiple Items

```yaml
editor:
  - type: expandable
    icon: mdi:playlist-edit
    title: "Dropdown Configuration"
    schema:
      - type: constant
        label: "Configure custom dropdown items. Each item can have a label, icon, color and action."
      
      - name: dropdown_items
        label: Custom Dropdown Items
        selector:
          object:
            fields:
              position:
                label: Position in List
                selector:
                  number:
                    min: 1
                    max: 100
                    step: 1
                    mode: box
              name:
                label: Label Text
                selector:
                  text:
                    multiline: false
              icon:
                label: Icon
                selector:
                  icon: {}
              color:
                label: Icon Color
                selector:
                  text:
                    type: color
              action:
                label: Custom Action
                selector:
                  action: {}
            label_field: name  # Shows 'name' as the item title
            description_field: position  # Shows 'position' as subtitle
            multiple: true  # Allows adding multiple items
```

**Result:** User can add multiple dropdown items, each with its own configuration!

#### Example 4: Nested Expandables with Info Text

```yaml
editor:
  - type: expandable
    icon: mdi:cog
    title: "Main Configuration"
    expanded: true
    schema:
      - type: constant
        label: "Configure each section independently. Only configured items will be changed."
      
      - type: expandable
        icon: mdi:numeric-1-circle
        title: "Section 1"
        schema:
          - name: section1_enabled
            label: Enable Section 1
            selector:
              boolean: {}
          - name: section1_name
            label: Section Name
            selector:
              text: {}
      
      - type: expandable
        icon: mdi:numeric-2-circle
        title: "Section 2"
        schema:
          - name: section2_enabled
            label: Enable Section 2
            selector:
              boolean: {}
          - name: section2_name
            label: Section Name
            selector:
              text: {}
```

### Editor Best Practices

#### 1. Choosing Editor Format
- **Use `settings:`** for simple modules with 3-5 options
- **Use `expandable`** for complex modules with many options or logical grouping

#### 2. Field Properties
```yaml
- name: field_name        # REQUIRED - config key
  label: Field Label      # REQUIRED - shown in UI
  description: Help text  # OPTIONAL - shown below field
  selector:               # REQUIRED - defines input type
    type: {}
  default: value          # OPTIONAL - default value
```

#### 3. Selector Choice
- **Boolean:** Simple on/off toggles
- **Select:** 2-10 predefined options
- **Number:** Numeric values with constraints
- **Entity:** Entity picker (with optional domain filter)
- **Icon:** Icon picker for mdi: icons
- **Color_RGB:** Color picker
- **Text:** Free text input
- **Object:** Complex nested configurations
- **Action:** Custom action definitions

#### 4. Default Values
- Always provide sensible defaults
- Use CSS variables for colors: `"var(--primary-color)"`
- Numbers: Match your code's fallback values

#### 5. Labels & Descriptions
- Labels: Short, clear (2-5 words)
- Descriptions: Explain conflicts, ranges, or special behavior
- Example: `"Hide Original Icon (Auto-hidden with Indicator - Pointer)"`

### Editor Quick Reference Table

| Selector | Supported | Use Case | Example Output |
|----------|-----------|----------|----------------|
| `entity` | ✅ Yes | Entity picker | `"sensor.temp"` |
| `select` | ✅ Yes | Dropdown/radio | `"option1"` |
| `number` | ✅ Yes | Numeric input | `42` |
| `boolean` | ✅ Yes | Toggle switch | `true` |
| `icon` | ✅ Yes | Icon picker | `"mdi:home"` |
| `color_rgb` | ✅ Yes | Color picker | `[255,0,0]` |
| `text` | ✅ Yes | Text input | `"string"` |
| `text: {type: color}` | ✅ Yes | Color as hex text | `"#ff0000"` |
| `action` | ✅ Yes | Action editor | `{action: "..."}` |
| `object` | ✅ Yes | Complex objects | `{field: value}` |
| `type: constant` | ✅ Yes | Info label | _(display only)_ |
| `area` | ❌ No | Area picker | - |
| `device` | ❌ No | Device picker | - |
| `time` | ❌ No | Time picker | - |
| `date` | ❌ No | Date picker | - |
| `template` | ❌ No | Jinja2 editor | - |
| `condition` | ❌ No | Condition editor | - |
| `trigger` | ❌ No | Trigger editor | - |

### Common Editor Formatting Mistakes

| Mistake | Issue | Fix |
|---------|-------|-----|
| 4-space indentation | Parser fails | Use 2 spaces per level |
| Missing `selector:` | No input shown | Add selector with type |
| Missing `name:` | Config not saved | Add unique name for each field |
| Wrong nesting level | Visual issues | Follow 2-space per level rule |
| Duplicate `name:` values | Config conflicts | Ensure all names unique |
| Array item not marked with `-` | YAML syntax error | Start array items with `- ` |

### Editor Indentation Quick Reference

```
editor:                 (2 from module_id)
  - type:               (4 = 2+2 array)
    title:              (4 = same level as type)
    schema:             (4 = same level)
      - name:           (6 = 4+2 nested array)
        label:          (8 = 6+2 property)
        selector:       (8 = same level)
          type:         (10 = 8+2 selector)
            option:     (12 = 10+2 config)
```

### How to Verify Selector Support

If unsure whether a selector works in BubbleCard:

1. **Check existing modules** in `Modules/` directory
2. **Test in simplest form** (add one field, reload card)
3. **Check browser console** for errors
4. **Reference this document** for confirmed working selectors

---

## Best Practices

### 1. Always Wrap Code in IIFE

```javascript
${(() => {
    // Your code here
})()}
```

### 2. Prevent Double Execution

```javascript
if (card.dataset.myModuleApplied) return;
card.dataset.myModuleApplied = 'true';
```

### 3. Use Optional Chaining

```javascript
const value = this.config?.module_id?.field || defaultValue;
```

### 4. Provide Defaults in Editor

```yaml
- name: timeout
  label: "Timeout (minutes)"
  default: 0
  selector:
    number:
      min: 0
      max: 60
```

### 5. Clean Up Resources

```javascript
// Store observer reference
if (card._myModuleObserver) {
    card._myModuleObserver.disconnect();
}

const observer = new MutationObserver(callback);
card._myModuleObserver = observer;
```

### 6. Use Descriptive Names

```yaml
module_id:  # ✅ Good: entity_name_builder
            # ❌ Bad: enb, module1
```

### 7. Add Helpful Descriptions

```yaml
description: |
  <h2>My Module</h2>
  <p>This module does X, Y, and Z.</p>
  <h3>Example Configuration:</h3>
  <code-block><pre>
  my_module:
    setting: value
  </pre></code-block>
```

### 8. Test on Multiple Card Types

Even if targeting specific cards, test on all supported types.

### 9. Version Your Modules

Use semantic versioning: `v1.0.0`, `v1.1.0`, `v2.0.0`

### 10. Comment Your Code

```javascript
${(() => {
    // Prevent double execution
    if (card.dataset.applied) return;
    card.dataset.applied = 'true';
    
    // Get configuration with defaults
    const settings = this.config?.my_module || {};
    const color = settings.color || 'blue';
    
    // Apply styling
    const icon = card.querySelector('.bubble-icon-container');
    if (icon) {
        icon.style.background = `var(--${color}-color)`;
    }
})()}
```

---

## Common Patterns

### Pattern 1: Global Singleton

For resources shared across all cards (like PIN popover):

```javascript
${(() => {
    // Check if global controller exists
    if (!window._myGlobalController) {
        window._myGlobalController = {
            // Shared state and methods
            data: {},
            initialize() {
                // Setup code
            }
        };
    }
    
    // Use the global controller
    const controller = window._myGlobalController;
})()}
```

### Pattern 2: Per-Card State

Store state on the card element to survive re-renders:

```javascript
${(() => {
    // Initialize state if needed
    if (!card._myModuleState) {
        card._myModuleState = {
            counter: 0,
            lastUpdate: Date.now()
        };
    }
    
    // Access state
    card._myModuleState.counter++;
})()}
```

### Pattern 3: Event Handlers

Define handlers once, attach only when needed:

```javascript
${(() => {
    if (card.dataset.applied) return;
    card.dataset.applied = 'true';
    
    // Define handlers once
    if (!card._myHandlers) {
        card._myHandlers = {
            onClick: (e) => {
                console.log('Clicked!', e);
            }
        };
    }
    
    // Attach if not already attached
    if (!card._myListenersAttached) {
        card.addEventListener('click', card._myHandlers.onClick);
        card._myListenersAttached = true;
    }
})()}
```

### Pattern 4: MutationObserver

Watch for DOM changes:

```javascript
${(() => {
    // Disconnect old observer
    if (card._myObserver) {
        card._myObserver.disconnect();
    }
    
    const observer = new MutationObserver((mutations) => {
        // React to changes
    });
    
    observer.observe(card, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-animated']
    });
    
    card._myObserver = observer;
})()}
```

### Pattern 5: Conditional Rendering

```javascript
${(() => {
    const settings = this.config?.my_module || {};
    
    if (settings.show_element && someCondition) {
        // Create and add element
        const element = document.createElement('div');
        element.textContent = 'Hello';
        card.appendChild(element);
    }
})()}
```

---

## Real-World Module Examples

### Example 1: Entity Name Builder (Complete Module)

A full-featured module that builds custom entity names with drag-and-drop ordering:

```yaml
entity_name_builder:
  name: Entity Name Builder
  version: v1.0.0
  creator: KingNutshell
  supported:
    - all
  description: |
    <div><h2>🏷️ Entity Name Builder v1.0.0</h2>
        <p>
            <strong>Build custom entity names with drag-and-drop!</strong><br>
            Create entity display names using Floor, Area, Device, and Entity components.
        </p>     
        <h3>✨ Features</h3>
        <ul>
            <li><strong>Drag-and-Drop:</strong> Reorder name parts by dragging</li>
            <li><strong>Dual Separators:</strong> Different separators for normal and scrolling text</li>
            <li><strong>Scrolling Support:</strong> Custom separator or use BubbleCard's default</li>
        </ul>
    </div>
  
  code: |
    ${(() => {
        const settings = this.config?.entity_name_builder || {};
        
        // Create unique key based on settings - only re-run when settings change
        const settingsKey = JSON.stringify({
            separator: settings.separator,
            scrollingSeparator: settings.scrolling_separator,
            nameParts: settings.name_parts
        });
        
        if (card.dataset.entityNameBuilderSettings === settingsKey) return;
        card.dataset.entityNameBuilderSettings = settingsKey;
        
        // Get settings with defaults
        const separator = settings.separator || ' ';
        const scrollingSeparator = settings.scrolling_separator === 'default' ? ' | ' : 
                                   (settings.scrolling_separator === 'same' || !settings.scrolling_separator ? separator : settings.scrolling_separator);
        const nameParts = settings.name_parts || [];
        
        if (!nameParts || nameParts.length === 0) return;
        
        const entityId = this.config?.entity;
        if (!entityId) return;
        
        const hass = this._hass || this.hass;
        
        // Get location hierarchy
        const getLocation = (id) => {
            const result = { area: null, floor: null, device: null, name: null };
            
            if (hass.states?.[id]) {
                result.name = hass.states[id].attributes.friendly_name || id;
            }
            
            const entity = hass.entities?.[id];
            if (!entity) return result;
            
            if (entity.area_id && hass.areas?.[entity.area_id]) {
                const area = hass.areas[entity.area_id];
                result.area = area.name;
                
                if (area.floor_id && hass.floors?.[area.floor_id]) {
                    result.floor = hass.floors[area.floor_id].name;
                }
            }
            
            if (entity.device_id && hass.devices?.[entity.device_id]) {
                const device = hass.devices[entity.device_id];
                result.device = device.name_by_user || device.name;
                
                if (!result.area && device.area_id && hass.areas?.[device.area_id]) {
                    const area = hass.areas[device.area_id];
                    result.area = area.name;
                    
                    if (!result.floor && area.floor_id && hass.floors?.[area.floor_id]) {
                        result.floor = hass.floors[area.floor_id].name;
                    }
                }
            }
            
            return result;
        };
        
        const location = getLocation(entityId);
        
        // Build name from parts
        const buildName = (sep) => {
            const parts = nameParts.map(part => {
                const type = part.type;
                if (type === 'Floor') return location.floor;
                if (type === 'Area') return location.area;
                if (type === 'Device') return location.device;
                if (type === 'Entity') return location.name;
                return null;
            }).filter(p => p !== null);
            
            return parts.join(sep);
        };
        
        const displayName = buildName(separator);
        const scrollingName = buildName(scrollingSeparator);
        
        // Update name element
        let isUpdating = false;
        const update = () => {
            if (isUpdating) return;
            isUpdating = true;
            
            const el = card.querySelector('.bubble-name');
            if (el) {
                const isScrolling = el.hasAttribute('data-animated');
                
                if (isScrolling) {
                    if (el.textContent !== scrollingName) {
                        el.textContent = scrollingName;
                    }
                } else {
                    if (el.textContent !== displayName) {
                        el.textContent = displayName;
                    }
                }
                
                setTimeout(() => { isUpdating = false; }, 50);
            }
        };
        
        setTimeout(update, 100);
        
        // Watch for scrolling animation changes
        if (card._entityNameBuilderObserver) {
            card._entityNameBuilderObserver.disconnect();
        }
        
        const observer = new MutationObserver((mutations) => {
            const hasRelevantChange = mutations.some(m => 
                m.type === 'childList' || 
                (m.type === 'attributes' && m.attributeName !== 'textContent')
            );
            if (hasRelevantChange) {
                update();
            }
        });
        
        observer.observe(card, { 
            childList: true, 
            subtree: true,
            attributes: true,
            attributeFilter: ['data-animated']
        });
        
        card._entityNameBuilderObserver = observer;
    })()}
  
  editor:
    - type: expandable
      title: Entity Name Builder
      icon: mdi:format-text
      expanded: true
      schema:
        - type: constant
          label: Add name parts and drag to reorder them.
        
        - name: name_parts
          label: Name Parts
          selector:
            object:
              fields:
                type:
                  label: Part Type
                  selector:
                    select:
                      options:
                        - value: Floor
                          label: Floor
                        - value: Area
                          label: Area
                        - value: Device
                          label: Device
                        - value: Entity
                          label: Entity Name
              label_field: type
              multiple: true
    
    - type: expandable
      title: Advanced Options
      icon: mdi:cog
      expanded: false
      schema:
        - name: separator
          label: Name Separator
          description: Character(s) to separate name parts
          default: " "
          selector:
            select:
              options:
                - value: " "
                  label: Space ( )
                - value: " - "
                  label: Dash ( - )
                - value: " | "
                  label: Pipe ( | )
                - value: " → "
                  label: Arrow ( → )
        
        - name: scrolling_separator
          label: Scrolling Text Separator
          default: "same"
          selector:
            select:
              options:
                - value: "default"
                  label: Card Default ( | )
                - value: "same"
                  label: Same as Name Separator
                - value: " → "
                  label: Arrow ( → )
```

**Key Features:**
- ✅ Settings-based re-execution (only runs when config changes)
- ✅ Hierarchical location detection (Floor → Area → Device → Entity)
- ✅ Dual separator system (normal vs scrolling)
- ✅ MutationObserver for scrolling detection
- ✅ Drag-and-drop ordering via Object selector
- ✅ Expandable editor sections

### Example 2: PIN Lock Module (Advanced Security)

A complete security module with global singleton, timers, and user exclusions:

```yaml
pin_lock_mod:
  name: PIN Lock Module
  version: v1.0.0
  creator: KingNutshell
  supported:
    - button
    - climate
    - cover
    - media-player
    - select
  
  code: |
    ${(() => {
        // Manual config toggle for testing
        const MANUAL_CONFIG = true;
        
        const manualSettings = {
            pin: '0000',
            auto_lock_timeout: 0,
            lock_icon: 'mdi:lock',
            unlock_icon: 'mdi:lock-open',
            lock_style: 'badge',
            blur_intensity: 1,
            exclude_users: '',
            exclude_admins: false
        };
        
        // Initialize global timer controller
        if (!window._bubblePinTimerController) {
            window._bubblePinTimerController = {
                timers: {},
                intervals: {},
                badges: {}
            };
        }
        const timerController = window._bubblePinTimerController;
        
        // Settings access
        const settings = MANUAL_CONFIG ? manualSettings : (this.config?.pin_lock_mod || {});
        const getSetting = (key, fallback) => settings[key] !== undefined ? settings[key] : fallback;
        
        // Get current user
        const getCurrentUser = () => {
            try {
                const hass = this._hass || this.hass;
                if (hass && hass.user) {
                    return {
                        id: hass.user.id,
                        name: hass.user.name,
                        isAdmin: hass.user.is_admin,
                        isOwner: hass.user.is_owner
                    };
                }
            } catch (e) {
                console.warn('[PIN Lock] Could not get user info:', e);
            }
            return null;
        };
        
        const currentUser = getCurrentUser();
        
        // Check user exclusions
        const isUserExcluded = () => {
            if (!currentUser || !currentUser.name) return false;
            
            if (getSetting('exclude_admins', false) && currentUser.isAdmin) {
                return true;
            }
            
            const excludeUsersSetting = getSetting('exclude_users', '');
            if (!excludeUsersSetting) return false;
            
            const excludedUsers = excludeUsersSetting
                .split(',')
                .map(username => username.trim().toLowerCase())
                .filter(username => username.length > 0);
            
            return excludedUsers.includes(currentUser.name.toLowerCase());
        };
        
        // Exit early for excluded users
        if (isUserExcluded()) {
            console.log('[PIN Lock] Skipping PIN lock for excluded user');
            return;
        }
        
        // Device-specific storage
        const getDeviceId = () => {
            let deviceId = localStorage.getItem('bubble_pin_device_id');
            if (!deviceId) {
                const browserInfo = navigator.userAgent.substring(0, 50);
                const screenInfo = `${screen.width}x${screen.height}x${screen.colorDepth}`;
                const randomPart = Math.random().toString(36).substr(2, 9);
                const timestamp = Date.now();
                const userPart = currentUser ? `_user${currentUser.id}` : '';
                deviceId = `device_${randomPart}_${timestamp}${userPart}_${btoa(browserInfo + screenInfo).substr(0, 8)}`;
                localStorage.setItem('bubble_pin_device_id', deviceId);
            }
            return deviceId;
        };
        
        const DEVICE_ID = getDeviceId();
        const baseKey = this.config.entity || 'card';
        const STORAGE_KEY = `bubble_pin_lock_${baseKey}_${DEVICE_ID}`;
        
        // Prevent re-initialization if locked or popover open
        if (card.dataset.pinLockModApplied) {
            const lastInit = parseInt(card.dataset.pinLockModInitTime || '0');
            const timeSinceInit = Date.now() - lastInit;
            
            if (timeSinceInit < 5000) return;
            if (card._pinLockState === true || card._pinPopoverOpen === true) return;
        }
        
        card.dataset.pinLockModApplied = 'true';
        card.dataset.pinLockModInitTime = String(Date.now());
        
        // Configuration
        const PIN_CODE = String(getSetting('pin', '0000')).padStart(4, '0').slice(0, 4);
        const AUTO_LOCK_TIMEOUT = getSetting('auto_lock_timeout', 0);
        const LOCK_STYLE = getSetting('lock_style', 'badge');
        
        // ... rest of PIN lock implementation
        
        // Store functions for event handlers
        card._pinLockModuleFunctions = {
            saveLockState: (locked) => {
                card._pinLockState = locked;
                localStorage.setItem(STORAGE_KEY, locked ? 'locked' : 'unlocked');
            },
            startAutoLockTimer: () => {
                // Timer implementation
            }
        };
        
        // Define event handlers ONCE
        if (!card._pinLockEventHandlers) {
            card._pinLockEventHandlers = {
                handleInteraction: (e) => {
                    if (card._pinLockState === true) return;
                    
                    const now = Date.now();
                    const timeSinceLastReset = now - (card._pinLockLastTimerReset || 0);
                    
                    if (timeSinceLastReset >= 2000) {
                        card._pinLockLastTimerReset = now;
                        card._pinLockModuleFunctions.startAutoLockTimer();
                    }
                }
            };
        }
        
        // Attach listeners only once
        if (!card._pinLockListenersAttached) {
            card.addEventListener('mousedown', card._pinLockEventHandlers.handleInteraction, false);
            card.addEventListener('touchstart', card._pinLockEventHandlers.handleInteraction, { passive: true });
            card._pinLockListenersAttached = true;
        }
    })()}
  
  editor:
    - type: expandable
      title: PIN Lock Settings
      icon: mdi:lock
      expanded: true
      schema:
        - name: pin
          label: PIN Code
          default: "0000"
          selector:
            text:
              type: text
        
        - name: auto_lock_timeout
          label: Auto-lock timeout (minutes)
          description: Resets on interaction, 0 = disabled
          default: 0
          selector:
            number:
              min: 0
              max: 60
              step: 1
        
        - name: lock_style
          label: Lock Style
          default: badge
          selector:
            select:
              options:
                - label: Overlay (full card overlay with icon)
                  value: overlay
                - label: Badge (small icon top-left)
                  value: badge
                - label: Badge + Overlay (badge with blur, no icon)
                  value: badge_overlay
                - label: None (invisible)
                  value: none
    
    - type: expandable
      title: Detailed Lock Styling
      icon: mdi:palette
      expanded: false
      schema:
        - name: lock_icon
          label: Lock Icon
          default: mdi:lock
          selector:
            icon:
        
        - name: unlock_icon
          label: Unlock Icon
          default: mdi:lock-open
          selector:
            icon:
        
        - name: blur_intensity
          label: Blur Intensity
          description: Blur effect strength in pixels
          default: 1
          selector:
            number:
              min: 0
              max: 5
              step: 0.5
              mode: slider
    
    - type: expandable
      title: User Exclusions
      icon: mdi:account-multiple
      expanded: false
      schema:
        - type: constant
          label: Exclude specific users or all admins from PIN lock protection
        
        - name: exclude_users
          label: Excluded Usernames
          description: Comma-separated list (e.g., "admin,john,jane")
          selector:
            text:
              type: text
        
        - name: exclude_admins
          label: Exclude All Admin Users
          selector:
            boolean:
```

**Key Features:**
- ✅ Global singleton for PIN popover
- ✅ Device-specific storage keys
- ✅ User exclusion system (individual users + all admins)
- ✅ Persistent event handlers across re-renders
- ✅ Timer management with global controller
- ✅ Manual configuration mode for testing
- ✅ Multiple lock styles (overlay, badge, badge_overlay, none)

---

## Examples

### Example 1: Simple CSS Module

```yaml
red_background:
  name: "Red Background"
  version: "v1.0.0"
  creator: "Example"
  supported: ["button"]
  description: |
    Changes button background to red.
  code: |
    .bubble-button-card-container {
      background: red !important;
    }
```

### Example 2: JS Module with Configuration

```yaml
icon_size:
  name: "Custom Icon Size"
  version: "v1.0.0"
  creator: "Example"
  supported: ["all"]
  description: |
    Customize icon size via editor.
  code: |
    ${(() => {
        const size = this.config?.icon_size?.size || 24;
        const icon = card.querySelector('.bubble-icon');
        if (icon) {
            icon.style.setProperty('--mdc-icon-size', `${size}px`);
        }
    })()}
  editor:
    - name: size
      label: "Icon Size (px)"
      default: 24
      selector:
        number:
          min: 16
          max: 64
          step: 2
```

### Example 3: Module with Expandable Sections

```yaml
advanced_styling:
  name: "Advanced Styling"
  version: "v1.0.0"
  creator: "Example"
  supported: ["button"]
  code: |
    ${(() => {
        const settings = this.config?.advanced_styling || {};
        const card = document.querySelector('.bubble-button-card-container');
        
        if (card) {
            if (settings.background_color) {
                card.style.background = `var(--${settings.background_color}-color)`;
            }
            if (settings.border_radius) {
                card.style.borderRadius = `${settings.border_radius}px`;
            }
        }
    })()}
  editor:
    - type: expandable
      title: "Colors"
      icon: mdi:palette
      expanded: true
      schema:
        - name: background_color
          label: "Background Color"
          selector:
            ui_color: {}
    
    - type: expandable
      title: "Dimensions"
      icon: mdi:resize
      expanded: false
      schema:
        - name: border_radius
          label: "Border Radius"
          default: 32
          selector:
            number:
              min: 0
              max: 50
              mode: slider
```

---

## Advanced Patterns from Real Modules

### Pattern: Global Singleton with Shared Resources (PIN Lock Module)

When you need to share resources across all cards (like a PIN entry dialog):

```javascript
${(() => {
    // Initialize global controller FIRST (before any card-specific code)
    if (!window._bubblePinPopoverController) {
        window._bubblePinPopoverController = {
            popover: null,
            backdrop: null,
            enteredPin: '',
            activeCard: null,
            
            showPopover(cardElement, pinCode, callbacks) {
                this.activeCard = cardElement;
                this.popover.style.display = 'block';
                this.backdrop.style.display = 'block';
                
                if (this.activeCard) {
                    this.activeCard._pinPopoverOpen = true;
                }
            },
            
            closePopover() {
                this.popover.style.display = 'none';
                this.backdrop.style.display = 'none';
                this.enteredPin = '';
                
                if (this.activeCard) {
                    this.activeCard._pinPopoverOpen = false;
                }
            }
        };
        
        // Create DOM elements once globally
        const popover = document.createElement('div');
        popover.className = 'my-global-popover';
        document.body.appendChild(popover);
        
        window._bubblePinPopoverController.popover = popover;
    }
    
    // Use the global controller in this card
    const controller = window._bubblePinPopoverController;
    
    // Card-specific code here
    card.addEventListener('click', () => {
        controller.showPopover(card, '1234', {
            onSuccess: () => console.log('Unlocked!')
        });
    });
})()}
```

**Key Points:**
- Create global object only once (`if (!window._myController)`)
- Store DOM elements globally to avoid recreation
- Store card reference to track which card is active
- Access from any card instance

### Pattern: Device-Specific Storage Keys

When you need per-device state (like lock state on different devices):

```javascript
${(() => {
    // Generate unique device ID
    const getDeviceId = () => {
        let deviceId = localStorage.getItem('my_module_device_id');
        if (!deviceId) {
            const browserInfo = navigator.userAgent.substring(0, 50);
            const screenInfo = `${screen.width}x${screen.height}`;
            const randomPart = Math.random().toString(36).substr(2, 9);
            const timestamp = Date.now();
            
            deviceId = `device_${randomPart}_${timestamp}_${btoa(browserInfo + screenInfo).substr(0, 8)}`;
            localStorage.setItem('my_module_device_id', deviceId);
        }
        return deviceId;
    };
    
    const DEVICE_ID = getDeviceId();
    const baseKey = this.config.entity || 'card';
    const STORAGE_KEY = `my_module_${baseKey}_${DEVICE_ID}`;
    
    // Now storage is unique per card per device
    const savedState = localStorage.getItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, 'new_value');
})()}
```

### Pattern: User Exclusion System

Skip module execution for specific users or admins:

```javascript
${(() => {
    // Get current Home Assistant user info
    const getCurrentUser = () => {
        try {
            const hass = this._hass || this.hass;
            if (hass && hass.user) {
                return {
                    id: hass.user.id,
                    name: hass.user.name,
                    isAdmin: hass.user.is_admin,
                    isOwner: hass.user.is_owner
                };
            }
        } catch (e) {
            console.warn('[Module] Could not get user info:', e);
        }
        return null;
    };
    
    const currentUser = getCurrentUser();
    
    // Check if user is excluded
    const isUserExcluded = () => {
        if (!currentUser || !currentUser.name) return false;
        
        const settings = this.config?.my_module || {};
        
        // Check if admins are excluded
        if (settings.exclude_admins && currentUser.isAdmin) {
            return true;
        }
        
        // Check if current user is in excluded list
        const excludedUsers = (settings.exclude_users || '')
            .split(',')
            .map(u => u.trim().toLowerCase())
            .filter(u => u.length > 0);
        
        return excludedUsers.includes(currentUser.name.toLowerCase());
    };
    
    // Exit early if user is excluded
    if (isUserExcluded()) {
        console.log('[Module] Skipping for excluded user');
        return;
    }
    
    // Module code continues...
})()}
```

### Pattern: Timer Management with Global Controller

Manage timers across multiple card instances:

```javascript
${(() => {
    // Global timer controller
    if (!window._myTimerController) {
        window._myTimerController = {
            timers: {},      // Store timer IDs
            intervals: {},   // Store interval IDs
            badges: {}       // Store badge elements
        };
    }
    const timerController = window._myTimerController;
    
    const STORAGE_KEY = `timer_${this.config.entity}`;
    
    // Clear existing timer
    if (timerController.timers[STORAGE_KEY]) {
        clearTimeout(timerController.timers[STORAGE_KEY]);
        timerController.timers[STORAGE_KEY] = null;
    }
    
    if (timerController.intervals[STORAGE_KEY]) {
        clearInterval(timerController.intervals[STORAGE_KEY]);
        timerController.intervals[STORAGE_KEY] = null;
    }
    
    // Create new timer
    const timeoutMs = 60 * 1000; // 1 minute
    const endTime = Date.now() + timeoutMs;
    
    // Update every second
    timerController.intervals[STORAGE_KEY] = setInterval(() => {
        const remaining = endTime - Date.now();
        if (remaining <= 0) {
            clearInterval(timerController.intervals[STORAGE_KEY]);
            // Do something when timer expires
        }
        // Update UI
    }, 1000);
    
    // Set timeout
    timerController.timers[STORAGE_KEY] = setTimeout(() => {
        clearInterval(timerController.intervals[STORAGE_KEY]);
        // Timer expired
    }, timeoutMs);
})()}
```

### Pattern: Persistent Event Handlers Across Re-renders

Define event handlers once, keep them working through card updates:

```javascript
${(() => {
    // Prevent double execution but allow re-initialization
    if (card.dataset.myModuleApplied) {
        const lastInit = parseInt(card.dataset.myModuleInitTime || '0');
        const timeSinceInit = Date.now() - lastInit;
        
        // Skip if less than 5 seconds
        if (timeSinceInit < 5000) return;
        
        // Skip if certain conditions met (like popover is open)
        if (card._myPopoverOpen === true) return;
    }
    
    card.dataset.myModuleApplied = 'true';
    card.dataset.myModuleInitTime = String(Date.now());
    
    // Store module functions on card element
    card._myModuleFunctions = {
        doSomething: () => {
            console.log('Function called');
        }
    };
    
    // Define event handlers ONCE on first initialization
    if (!card._myEventHandlers) {
        card._myEventHandlers = {
            handleClick: (e) => {
                // Access latest functions via card._myModuleFunctions
                const funcs = card._myModuleFunctions;
                if (funcs && funcs.doSomething) {
                    funcs.doSomething();
                }
            }
        };
    }
    
    // Attach listeners only if not already attached
    if (!card._myListenersAttached) {
        const handlers = card._myEventHandlers;
        card.addEventListener('click', handlers.handleClick, true);
        card._myListenersAttached = true;
    }
})()}
```

### Pattern: Manual Configuration Mode for Testing

Easily switch between manual and editor configuration:

```javascript
${(() => {
    // MANUAL CONFIGURATION FOR TESTING
    const MANUAL_CONFIG = true; // Set to false to use editor
    
    const manualSettings = {
        option1: 'value1',
        option2: 42,
        option3: true
    };
    
    // Use manual or editor settings
    const settings = MANUAL_CONFIG ? manualSettings : (this.config?.my_module || {});
    const getSetting = (key, fallback) => settings[key] !== undefined ? settings[key] : fallback;
    
    // Access settings
    const option1 = getSetting('option1', 'default');
    const option2 = getSetting('option2', 0);
    const option3 = getSetting('option3', false);
    
    // Your module code using these settings...
})()}
```

### Pattern: Settings-Based Re-execution Detection

Only re-run when specific settings change:

```javascript
${(() => {
    const settings = this.config?.entity_name_builder || {};
    
    // Create unique key based on settings that matter
    const settingsKey = JSON.stringify({
        separator: settings.separator,
        scrollingSeparator: settings.scrolling_separator,
        nameParts: settings.name_parts
    });
    
    // If settings haven't changed, don't re-run
    if (card.dataset.myModuleSettings === settingsKey) return;
    card.dataset.myModuleSettings = settingsKey;
    
    // Settings changed, run update logic
    console.log('Settings changed, updating...');
    
    // Disconnect old observers if needed
    if (card._myObserver) {
        card._myObserver.disconnect();
    }
    
    // Create new observer with new settings
    const observer = new MutationObserver(() => {
        // Use current settings
    });
    
    card._myObserver = observer;
})()}
```

### Pattern: Reusable Element Storage

Store created elements globally to reuse across cards:

```javascript
${(() => {
    const STORAGE_KEY = `element_${this.config.entity}_blur`;
    
    // Global controller for storing elements
    if (!window._myElementController) {
        window._myElementController = {
            elements: {}
        };
    }
    const elementController = window._myElementController;
    
    // Create or reuse element
    if (!elementController.elements[STORAGE_KEY]) {
        const element = document.createElement('div');
        element.className = 'my-reusable-element';
        element.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
        `;
        elementController.elements[STORAGE_KEY] = element;
    }
    
    const myElement = elementController.elements[STORAGE_KEY];
    
    // Update element event handlers with current context
    if (myElement._oldClickHandler) {
        myElement.removeEventListener('click', myElement._oldClickHandler);
    }
    
    const handleClick = (e) => {
        // Use current module context
        console.log('Clicked with current settings');
    };
    
    myElement._oldClickHandler = handleClick;
    myElement.addEventListener('click', handleClick);
    
    // Add to card if not already present
    if (!card.contains(myElement)) {
        card.appendChild(myElement);
    }
})()}
```

### Pattern: Accessing Home Assistant Areas, Floors, Devices

Get hierarchical location information:

```javascript
${(() => {
    const entityId = this.config?.entity;
    if (!entityId) return;
    
    const hass = this._hass || this.hass;
    
    const getLocation = (id) => {
        const result = { area: null, floor: null, device: null, name: null };
        
        // Get entity name
        if (hass.states?.[id]) {
            result.name = hass.states[id].attributes.friendly_name || id;
        }
        
        // Get entity registry entry
        const entity = hass.entities?.[id];
        if (!entity) return result;
        
        // Get area
        if (entity.area_id && hass.areas?.[entity.area_id]) {
            const area = hass.areas[entity.area_id];
            result.area = area.name;
            
            // Get floor from area
            if (area.floor_id && hass.floors?.[area.floor_id]) {
                result.floor = hass.floors[area.floor_id].name;
            }
        }
        
        // Get device
        if (entity.device_id && hass.devices?.[entity.device_id]) {
            const device = hass.devices[entity.device_id];
            result.device = device.name_by_user || device.name;
            
            // If no area from entity, try from device
            if (!result.area && device.area_id && hass.areas?.[device.area_id]) {
                const area = hass.areas[device.area_id];
                result.area = area.name;
                
                if (!result.floor && area.floor_id && hass.floors?.[area.floor_id]) {
                    result.floor = hass.floors[area.floor_id].name;
                }
            }
        }
        
        return result;
    };
    
    const location = getLocation(entityId);
    console.log('Floor:', location.floor);
    console.log('Area:', location.area);
    console.log('Device:', location.device);
    console.log('Entity:', location.name);
})()}
```

### Pattern: Watching for Scrolling Text Changes

Detect when BubbleCard adds scrolling animation:

```javascript
${(() => {
    const updateName = () => {
        const nameEl = card.querySelector('.bubble-name');
        if (!nameEl) return;
        
        // Check if scrolling is active
        const isScrolling = nameEl.hasAttribute('data-animated');
        
        if (isScrolling) {
            // Use scrolling separator
            nameEl.textContent = 'Part1 → Part2 → Part3';
        } else {
            // Use normal separator
            nameEl.textContent = 'Part1 - Part2 - Part3';
        }
    };
    
    // Initial update
    updateName();
    
    // Disconnect old observer
    if (card._myNameObserver) {
        card._myNameObserver.disconnect();
    }
    
    // Watch for data-animated attribute changes
    const observer = new MutationObserver((mutations) => {
        const hasRelevantChange = mutations.some(m => 
            m.type === 'attributes' && m.attributeName === 'data-animated'
        );
        if (hasRelevantChange) {
            updateName();
        }
    });
    
    const nameEl = card.querySelector('.bubble-name');
    if (nameEl) {
        observer.observe(nameEl, {
            attributes: true,
            attributeFilter: ['data-animated']
        });
    }
    
    card._myNameObserver = observer;
})()}
```

---

## Additional Example Module Techniques

This section covers advanced patterns discovered in the official BubbleCard example modules.

### Custom Action Handling for Dropdown Items

Store and execute custom actions (navigation, service calls) for dropdown menu items:

```javascript
${(() => {
    // Initialize storage (once per card)
    if (!card._customSelectInitialized) {
        card._customSelectInitialized = true;
        card._customSelectActions = new Map();
        card._customSelectNavigate = new Map();
    }

    // Store action configuration
    const key = `${dropdownId}#${index}`;
    if (mod.navigate) {
        card._customSelectNavigate.set(key, mod.navigate);
    }
    if (mod.action) {
        const normalizedActions = Array.isArray(mod.action) ? mod.action : [mod.action];
        card._customSelectActions.set(key, normalizedActions);
    }

    // Execute service call action
    const executeCallServiceAction = (action, hass) => {
        if (!action || !hass) return;
        const service = action.action;
        const serviceData = action.data || {};
        const target = action.target || {};
        
        if (service && service.includes('.')) {
            const [domain, serviceName] = service.split('.');
            hass.callService(domain, serviceName, serviceData, target);
        }
    };

    // Execute multiple actions with delays
    const executeCustomActions = (actions, hass) => {
        if (!actions || !Array.isArray(actions) || !hass) return;
        actions.forEach((action, index) => {
            setTimeout(() => {
                executeCallServiceAction(action, hass);
            }, index * 50);
        });
    };

    // Execute navigation
    const executeNavigation = (path) => {
        if (!path) return;
        if (typeof history !== 'undefined' && history.pushState) {
            history.pushState(null, null, path);
            window.dispatchEvent(new PopStateEvent('popstate'));
        } else {
            window.location.href = path;
        }
    };
})()}
```

**Use Cases**: Color pickers, room selectors, quick action menus

### Conditional Badge Display on Icons

Show status badges on card icons based on conditions:

```javascript
${(() => {
    this.badgeElements ??= {};

    const processBadges = (containerSelector, badgeConfigs) => {
        const container = card.querySelector(containerSelector);
        if (!container) return;
        
        const existingBadges = this.badgeElements[containerSelector] ??= {};
        const newBadges = {};
        let posCounter = 1; // Dynamic position counter
        
        [1, 2, 3, 4].forEach(index => {
            const badgeConfig = badgeConfigs[`badge_${index}`];
            const badgeKey = `badge_${index}`;
            
            if (!badgeConfig?.entity && !badgeConfig?.icon) return;
            
            // Check conditions
            if (!badgeConfig?.condition || 
                checkConditionsMet([].concat(badgeConfig.condition), hass)) {
                
                let badgeElement = existingBadges[badgeKey] ?? document.createElement("div");
                badgeElement.className = `badge position-${posCounter}`;
                posCounter++;
                
                newBadges[badgeKey] = badgeElement;
                
                // Update appearance
                badgeElement.style.backgroundColor = badgeConfig.color
                    ? `var(--${badgeConfig.color}-color)`
                    : '';
                
                badgeElement.innerHTML = badgeConfig.icon
                    ? `<ha-icon icon="${badgeConfig.icon}"></ha-icon>`
                    : '';
                
                if (!container.contains(badgeElement)) {
                    container.appendChild(badgeElement);
                }
                
                // Show entity value
                if (badgeConfig.entity) {
                    const stateObj = hass.states[badgeConfig.entity];
                    if (stateObj) {
                        badgeElement.classList.add("text");
                        let textContent = badgeConfig.value_template
                            ? (hass.renderTemplate?.(badgeConfig.value_template, {
                                state: stateObj.state,
                                attributes: stateObj.attributes,
                                entity: stateObj
                              }) || 'Error')
                            : (badgeConfig.attribute
                                ? hass.formatEntityAttributeValue?.(stateObj, badgeConfig.attribute)
                                : hass.formatEntityState?.(stateObj));
                        
                        if (badgeElement.textContent !== textContent) {
                            badgeElement.textContent = textContent;
                        }
                    }
                }
            } else {
                existingBadges[badgeKey]?.remove();
            }
        });
        
        // Remove stale badges
        Object.keys(existingBadges).forEach(key => {
            if (!newBadges[key]) existingBadges[key].remove();
        });
        
        this.badgeElements[containerSelector] = newBadges;
    };

    // Apply to main icon
    config.main_icon && processBadges('.bubble-icon-container', config.main_icon);
})()}
```

**CSS for badges**:
```css
.badge {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    z-index: 1;
    background: var(--accent-color);
    color: var(--primary-text-color);
    font-size: 12px;
    height: 18px;
    min-width: 18px;
    border-radius: 10px;
    --mdc-icon-size: 12px;
    box-sizing: border-box;
    line-height: 0;
}
.badge.text {
    padding: 0 4px;
    width: auto;
}
.badge.position-1 { top: -4px; right: -4px; }
.badge.position-2 { bottom: -4px; right: -4px; }
.badge.position-3 { bottom: -4px; left: -4px; }
.badge.position-4 { top: -4px; left: -4px; }
```

### Setting Data Attributes for Custom Actions

Override default tap/hold/double-tap actions:

```javascript
${(() => {
    const actions = {
        button: {
            tap_action: {
                action: 'navigate',
                navigation_path: '/lovelace/lights'
            },
            hold_action: {
                action: 'none'
            },
            double_tap_action: {
                action: 'none'
            }
        },
        icon: {
            tap_action: {
                action: 'toggle'
            }
        }
    };

    // Apply to button
    const button = card.querySelector('.bubble-button-background');
    if (button) {
        if (actions.button.tap_action)
            button.setAttribute('data-tap-action', JSON.stringify(actions.button.tap_action));
        if (actions.button.hold_action)
            button.setAttribute('data-hold-action', JSON.stringify(actions.button.hold_action));
        if (actions.button.double_tap_action)
            button.setAttribute('data-double-tap-action', JSON.stringify(actions.button.double_tap_action));
    }
    
    // Apply to icon
    const icon = card.querySelector('.bubble-main-icon-container');
    if (icon) {
        if (actions.icon.tap_action)
            icon.setAttribute('data-tap-action', JSON.stringify(actions.icon.tap_action));
    }
})()}
```

### Advanced Condition Evaluation Helpers

Comprehensive condition checking with multiple types:

```javascript
const getState = (input, fallbackToRaw = true) => {
    if (input == null) return undefined;
    if (typeof input !== "string" && typeof input !== "object") 
        return fallbackToRaw ? input : undefined;
    
    const entityDetails = parseEntity(input);
    const stateObj = hass.states[entityDetails.entityId];
    
    if (!stateObj) return fallbackToRaw ? input : undefined;
    
    return entityDetails.attribute 
        ? stateObj.attributes[entityDetails.attribute] 
        : stateObj.state;
};

const parseEntity = (input) => {
    let entityId, attribute;
    if (typeof input === "object" && input !== null) {
        entityId = input.entity_id || input.entity;
        attribute = input.attribute || input.att;
    }
    if (typeof input === "string") {
        // Pattern: entity_id[attribute]
        const match = input.match(/^([A-z0-9_.]+)\[([A-z0-9_]+)]$/);
        if (match) {
            [, entityId, attribute] = match;
        } else {
            entityId = input;
        }
    }
    return { entityId, attribute };
};

function evaluateSingleCondition(condObj) {
    if (!condObj || typeof condObj !== "object") return false;
    if (!condObj.condition) return false;
    
    switch (condObj.condition) {
        case "state":
            const state = getState(condObj, false);
            if (state === undefined) return false;
            if (Array.isArray(condObj.state)) {
                return condObj.state.includes(state);
            }
            return state === condObj.state;
        
        case "numeric_state":
            const numVal = parseFloat(getState(condObj));
            if (isNaN(numVal)) return false;
            
            const aboveVal = parseFloat(getState(condObj.above));
            if (!isNaN(aboveVal) && numVal <= aboveVal) return false;
            
            const belowVal = parseFloat(getState(condObj.below));
            if (!isNaN(belowVal) && numVal >= belowVal) return false;
            
            return true;
        
        case "exists":
            return getState(condObj) !== undefined;
        
        case "and":
            if (!Array.isArray(condObj.conditions)) return false;
            return condObj.conditions.every((sc) => evaluateSingleCondition(sc));
        
        case "or":
            if (!Array.isArray(condObj.conditions)) return false;
            return condObj.conditions.some((sc) => evaluateSingleCondition(sc));
        
        case "not":
            if (Array.isArray(condObj.conditions) && condObj.conditions.length > 0) {
                return !evaluateSingleCondition(condObj.conditions[0]);
            }
            if (condObj.conditions) {
                return !evaluateSingleCondition(condObj.conditions);
            }
            return false;
        
        default:
            return false;
    }
}
```

### Dynamic Color Resolution

Resolve colors from entity states, CSS variables, or raw values:

```javascript
function resolveColor(color, defaultColor) {
    let resolvedColor = getState(color);
    if (!resolvedColor) return defaultColor ?? "var(--primary-color)";
    if (typeof resolvedColor !== "string") return defaultColor ?? "var(--primary-color)";
    
    resolvedColor = resolvedColor.trim();
    const validPrefixes = ["#", "rgb", "hsl", "var(--"];
    
    if (validPrefixes.some((prefix) => resolvedColor.startsWith(prefix))) {
        return resolvedColor;
    }
    
    // Convert to HA color variable
    return `var(--${resolvedColor}-color)`;
}

// Color interpolation with gradient stops
function resolveColorFromStops(progress, stops, interpolate) {
    // Handle HA reformatting arrays to objects
    if (!Array.isArray(stops) && typeof stops === "object" && stops !== null) {
        stops = Object.values(stops).sort((a, b) => a.percent - b.percent);
    }
    if (!Array.isArray(stops) || !stops || stops.length === 0) {
        return "var(--primary-color)";
    }
    
    const sortedStops = stops.slice().sort((a, b) => a.percent - b.percent);
    
    if (progress <= sortedStops[0].percent) {
        return resolveColor(sortedStops[0].color);
    }
    if (progress >= sortedStops[sortedStops.length - 1].percent) {
        return resolveColor(sortedStops[sortedStops.length - 1].color);
    }
    
    const lower = [...sortedStops].reverse().find((s) => s.percent <= progress);
    const upper = sortedStops.find((s) => s.percent >= progress);
    
    if (!interpolate || resolveColor(lower.color) === resolveColor(upper.color)) {
        return resolveColor(lower.color);
    }
    
    // Use CSS color-mix for interpolation
    const range = upper.percent - lower.percent;
    const frac = (progress - lower.percent) / range;
    const format = (v) => parseFloat(v.toFixed(2));
    
    return `color-mix(in srgb, ${resolveColor(lower.color)} ${format((1 - frac) * 100)}%, ${resolveColor(upper.color)} ${format(frac * 100)}%)`;
}
```

### Dropdown Item Customization

Modify dropdown menu items dynamically:

```javascript
${(() => {
    const applyModificationToItem = (item, mod) => {
        // Remove existing content
        const childrenToRemove = Array.from(item.children).filter(child =>
            child.tagName === 'HA-ICON' || child.slot === 'graphic'
        );
        childrenToRemove.forEach(child => child.remove());
        
        const textNodes = Array.from(item.childNodes).filter(node => 
            node.nodeType === Node.TEXT_NODE
        );
        textNodes.forEach(node => node.remove());
        
        item.removeAttribute('graphic');
        item.graphic = '';
        
        // Add custom name
        if (mod.name) {
            item.appendChild(document.createTextNode(mod.name));
        }
        
        // Add custom icon
        if (mod.icon) {
            const haIcon = document.createElement("ha-icon");
            haIcon.icon = mod.icon;
            haIcon.slot = 'graphic';
            
            if (mod.color) {
                haIcon.style.color = mod.color;
            }
            
            item.appendChild(haIcon);
            item.graphic = 'icon';
            item.setAttribute('graphic', 'icon');
        }
        
        item.dataset.customSelectModified = 'true';
    };

    // Wait for dropdown items to load
    const checkAndApply = () => {
        const items = dropdown.querySelectorAll("mwc-list-item");
        if (items.length === 0) {
            setTimeout(checkAndApply, 50);
            return;
        }
        
        modifications.forEach((mod) => {
            if (!mod) return;
            const targetIndex = mod.position ? mod.position - 1 : modifications.indexOf(mod);
            const item = items[targetIndex];
            if (item) applyModificationToItem(item, mod);
        });
    };

    checkAndApply();
})()}
```

### Multi-Entity State Display

Combine state/attributes from multiple entities:

```javascript
${(() => {
    const config = this.config.get_state_attribute || [];

    // Get and format values from multiple entities
    const values = config
        .map(cfg => {
            const entity = hass.states[cfg.entity];
            if (entity) {
                let rawValue;
                if (cfg.attribute) {
                    rawValue = entity.attributes[cfg.attribute];
                    if (rawValue !== undefined && rawValue !== 'unknown' && 
                        rawValue !== 'unavailable' && rawValue !== 'null' && rawValue !== '') {
                        return hass.formatEntityAttributeValue(entity, cfg.attribute);
                    }
                } else {
                    rawValue = entity.state;
                    if (rawValue !== undefined && rawValue !== 'unknown' && 
                        rawValue !== 'unavailable' && rawValue !== 'null' && rawValue !== '') {
                        return hass.formatEntityState(entity);
                    }
                }
            }
            return null;
        })
        .filter(value => value !== null && value !== "" && value.trim() !== "");

    // Display joined values
    card.querySelector('.bubble-state').innerText = values.join(' • ');
})()}
```

### Grid Layout Manipulation with CSS

Reorganize card layout using CSS Grid:

```css
/* Move sub-buttons below main content */
:host {
    --row-size-copy: var(--row-size,1);
}

.large .bubble-wrapper {
    position: relative;
    display: grid;
    grid-template-areas:
        'i n a' 
        'b b b' !important;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: var(--row-height,56px) 1fr;
    width: 100%;
    gap: 0px;
}

.large .bubble-content-container {
    grid-area: n;
    overflow: hidden;
}

.large .bubble-sub-button-container {
    --row-size: calc(var(--row-size-copy) - 1);
    grid-area: b;
    justify-self: center;
}

.large .bubble-buttons-container {
    grid-area: a;
}
```

### Editor Schema: Object Selector with Multiple Items

Allow drag-and-drop configuration of multiple items:

```yaml
- name: main_card
  label: Custom labels for main dropdown
  selector:
    object:
      fields:
        position:
          label: Position in dropdown list
          selector:
            number:
              min: 1
              max: 1000
              step: 1
              mode: box
        name:
          label: Custom label text
          selector:
            text:
              multiline: false
        icon:
          label: Custom icon
          selector:
            icon: {}
        color:
          label: Icon color
          selector:
            text:
              type: color
        navigate:
          label: Navigation path
          selector:
            text:
              multiline: false
        action:
          label: Custom actions
          selector:
            action: {}
      label_field: name
      description_field: position
      multiple: true
```

### Editor Schema: Context-Aware Attribute Selector

Link attribute selector to entity field:

```yaml
- name: entity
  label: Entity (optional)
  selector:
    entity: {}
- name: attribute
  label: Attribute
  selector:
    attribute:
      entity_id: config.badges.main_icon.badge_1.entity
```

### Editor Schema: UI Color Selector

Home Assistant color picker with theme integration:

```yaml
- name: color
  label: Badge background color (optional)
  selector:
    ui_color:
      include_none: true
      default_color: accent
```

---

## Quick Reference Cheat Sheet

### Essential Code Patterns

```javascript
// 1. Access module configuration
const config = this.config.module_id || {};
const value = this.config.module_id?.field_name || 'default';

// 2. Get entity state
const stateObj = hass.states['entity_id'];
const state = stateObj?.state;
const attribute = stateObj?.attributes.attribute_name;

// 3. Format entity values
const formattedState = hass.formatEntityState(stateObj);
const formattedAttr = hass.formatEntityAttributeValue(stateObj, 'attr_name');

// 4. Check conditions
if (checkConditionsMet(config.condition, hass)) {
    // Condition met
}

// 5. Query DOM elements
const element = card.querySelector('.bubble-icon');
const elements = card.querySelectorAll('.bubble-sub-button');

// 6. Prevent double execution
if (card.dataset.moduleApplied) return;
card.dataset.moduleApplied = 'true';

// 7. Call HA service
hass.callService('light', 'turn_on', { brightness: 255 }, { entity_id: 'light.x' });

// 8. Navigate
history.pushState(null, null, '/lovelace/view');
window.dispatchEvent(new PopStateEvent('popstate'));

// 9. Create/update element
let badge = card._myBadge ?? document.createElement('div');
badge.textContent = 'New';
if (!card.contains(badge)) card.appendChild(badge);
card._myBadge = badge;

// 10. MutationObserver
const observer = new MutationObserver((mutations) => { /* handle */ });
observer.observe(element, { attributes: true, childList: true });
card._myObserver = observer;
```

### Common CSS Patterns

```css
/* Override with importance */
.bubble-icon { 
    color: red !important; 
}

/* Conditional styling with JS */
${(() => {
    const isOn = hass.states['light.living_room']?.state === 'on';
    return isOn ? '.bubble-icon { color: yellow; }' : '';
})()}

/* Use CSS variables */
.bubble-button-background {
    background: var(--accent-color) !important;
}

/* Custom properties */
:host {
    --custom-size: 40px;
}
.bubble-icon {
    width: var(--custom-size);
    height: var(--custom-size);
}

/* Hide elements */
.bubble-sub-button-1 { 
    display: none !important; 
}

/* Position absolute elements */
.my-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    z-index: 1;
}
```

### Editor Schema Quick Templates

```yaml
# Text input
- name: my_text
  label: "Label"
  selector:
    text: {}

# Number with slider
- name: my_number
  label: "Value"
  selector:
    number:
      min: 0
      max: 100
      step: 1
      mode: slider

# Boolean toggle
- name: my_bool
  label: "Enable"
  selector:
    boolean: {}

# Entity selector
- name: my_entity
  label: "Entity"
  selector:
    entity:
      filter:
        domain: light

# Icon picker
- name: my_icon
  label: "Icon"
  selector:
    icon: {}

# Color picker
- name: my_color
  label: "Color"
  selector:
    ui_color:
      default_color: accent

# Dropdown select
- name: my_select
  label: "Option"
  selector:
    select:
      options:
        - label: "Option 1"
          value: "opt1"
        - label: "Option 2"
          value: "opt2"

# Expandable section
- type: expandable
  title: "Advanced"
  icon: "mdi:tune"
  expanded: false
  schema:
    - name: setting1
      label: "Setting 1"
      selector:
        text: {}

# Condition selector
- name: my_condition
  label: "Show when"
  selector:
    condition: {}

# Object with multiple items
- name: items
  label: "Items"
  selector:
    object:
      fields:
        name:
          label: "Name"
          selector:
            text: {}
        icon:
          label: "Icon"
          selector:
            icon: {}
      label_field: name
      multiple: true
```

---

## Development Workflow

### Step-by-Step Module Creation

**Phase 1: Planning**
1. Define what the module should do
2. List required configuration options
3. Identify target card types
4. Sketch the UI (if editor is needed)

**Phase 2: Basic Setup**
1. Create module structure in `bubble-modules.yaml`:
```yaml
my_module:
    name: "My Module"
    version: "v1.0.0"
    creator: "Your Name"
    supported: ["button"]
    description: "Description here"
    code: |
        ${(() => {
            console.log('Module loaded');
        })()}
```

2. Test basic loading:
   - Refresh Home Assistant
   - Open card editor
   - Go to Modules → My Modules
   - Apply module to test card
   - Check browser console for log

**Phase 3: Core Functionality**
1. Add prevention of double execution:
```javascript
if (card.dataset.myModuleApplied) return;
card.dataset.myModuleApplied = 'true';
```

2. Access configuration:
```javascript
const config = this.config.my_module || {};
```

3. Implement core logic
4. Test on one card type
5. Check browser console for errors

**Phase 4: Editor Schema (if needed)**
1. Add `editor:` section
2. Start with simple fields
3. Test configuration saving
4. Add validation if needed
5. Group related fields in expandable sections

**Phase 5: Cross-Card Testing**
1. Test on all supported card types
2. Test with different entity types
3. Test edge cases (entity unavailable, etc.)
4. Test with other modules enabled
5. Test as global module

**Phase 6: Polish & Documentation**
1. Add clear description with HTML
2. Add usage examples in description
3. Test on mobile devices
4. Optimize performance
5. Add error handling
6. Document all options

**Phase 7: Sharing (optional)**
1. Take screenshot
2. Create GitHub discussion
3. Share YAML code
4. Respond to feedback
5. Update version as needed

---

## Troubleshooting Guide

### Common Errors and Solutions

#### Error: "Module not loading"
**Symptoms:** Module doesn't appear or doesn't execute

**Solutions:**
1. Check YAML syntax (use YAML validator)
2. Verify file path: `/config/www/bubble/bubble-modules.yaml`
3. Clear browser cache (Ctrl+F5)
4. Check browser console for errors
5. Verify `supported` card types match
6. Ensure module is enabled in card settings

#### Error: "Configuration not saving"
**Symptoms:** Editor changes don't persist

**Solutions:**
1. Check `name` fields match config access path
2. Verify selector syntax is correct
3. Check for duplicate `name` values
4. Ensure `editor:` is properly indented
5. Clear browser cache and refresh

#### Error: "Elements not found (querySelector returns null)"
**Symptoms:** `Cannot read property of null`

**Solutions:**
```javascript
// ❌ Wrong - element might not exist yet
const icon = card.querySelector('.bubble-icon');
icon.style.color = 'red';

// ✅ Correct - check existence
const icon = card.querySelector('.bubble-icon');
if (icon) {
    icon.style.color = 'red';
}

// ✅ Better - wait for element
const waitForElement = (selector, callback) => {
    const element = card.querySelector(selector);
    if (element) {
        callback(element);
    } else {
        setTimeout(() => waitForElement(selector, callback), 50);
    }
};

waitForElement('.bubble-icon', (icon) => {
    icon.style.color = 'red';
});
```

#### Error: "Module runs multiple times"
**Symptoms:** Console logs appear repeatedly

**Solutions:**
```javascript
// Add at start of module
if (card.dataset.myModuleApplied) return;
card.dataset.myModuleApplied = 'true';

// For modules that need re-execution on config change
const currentConfig = JSON.stringify(this.config.my_module);
if (card._lastConfig === currentConfig) return;
card._lastConfig = currentConfig;
```

#### Error: "CSS not applying"
**Symptoms:** Styles don't change appearance

**Solutions:**
1. Add `!important` to override existing styles
2. Increase CSS specificity
3. Check selector syntax (use browser DevTools)
4. Ensure CSS is before JavaScript templates
5. Verify element exists when style is applied

```css
/* ❌ Might not work */
.bubble-icon { color: red; }

/* ✅ More specific */
.bubble-card .bubble-icon { color: red !important; }
```

#### Error: "Entity state is undefined"
**Symptoms:** Cannot access entity.state

**Solutions:**
```javascript
// ❌ Wrong - no safety checks
const state = hass.states[config.entity].state;

// ✅ Correct - with checks
const stateObj = hass.states[config.entity];
if (!stateObj) {
    console.warn('Entity not found:', config.entity);
    return;
}
const state = stateObj.state;

// ✅ Best - with defaults
const state = hass.states[config.entity]?.state ?? 'unavailable';
```

#### Error: "Array expected but got object"
**Symptoms:** `forEach is not a function`

**Solutions:**
```javascript
// ❌ Wrong - assumes array
config.items.forEach(item => { /* ... */ });

// ✅ Correct - handle both
let items = config.items;
if (!Array.isArray(items)) {
    items = Object.values(items || {});
}
items.forEach(item => { /* ... */ });
```

#### Error: "Template error in console"
**Symptoms:** Red errors about templates

**Solutions:**
1. Check JavaScript syntax (missing parentheses, quotes, commas)
2. Ensure template is wrapped in `${(() => { })()}`
3. Verify all variables are defined
4. Use `try-catch` for error handling:

```javascript
${(() => {
    try {
        // Your code here
    } catch (error) {
        console.error('Module error:', error);
    }
})()}
```

#### Error: "Module conflicts with another module"
**Symptoms:** Unexpected behavior when multiple modules active

**Solutions:**
1. Use unique dataset names: `card.dataset.myUniqueModule`
2. Namespace stored data: `card._myModule_data`
3. Don't override other modules' elements
4. Clean up on re-execution
5. Test modules together

#### Error: "Performance issues / lag"
**Symptoms:** Dashboard feels slow

**Solutions:**
1. Avoid frequent DOM queries - store references
2. Disconnect observers when not needed
3. Debounce rapid updates
4. Use CSS transforms instead of position changes
5. Minimize re-renders

```javascript
// ❌ Bad - queries on every call
setInterval(() => {
    card.querySelector('.bubble-icon').style.color = getColor();
}, 100);

// ✅ Good - store reference and debounce
const icon = card.querySelector('.bubble-icon');
let timeout;
const update = () => {
    if (icon) icon.style.color = getColor();
};
const debouncedUpdate = () => {
    clearTimeout(timeout);
    timeout = setTimeout(update, 100);
};
```

---

## Testing Checklist

Use this checklist before publishing or deploying your module:

### Basic Functionality
- [ ] Module loads without console errors
- [ ] Configuration saves correctly in editor
- [ ] Module applies to correct card types
- [ ] Double execution is prevented
- [ ] All config options work as expected

### Edge Cases
- [ ] Works when entity is unavailable
- [ ] Works when entity is unknown
- [ ] Handles missing configuration gracefully
- [ ] Works with empty/null values
- [ ] Handles special characters in strings

### Cross-Card Compatibility
- [ ] Tested on all `supported` card types
- [ ] Works with sub-buttons
- [ ] Works with different button types (switch/slider/state)
- [ ] Compatible with card layouts (normal/large/rows)
- [ ] Works in pop-ups

### Browser & Device Testing
- [ ] Tested in Chrome/Edge
- [ ] Tested in Firefox
- [ ] Tested in Safari (if possible)
- [ ] Tested on mobile devices
- [ ] Tested on tablets
- [ ] No console errors in any browser

### Performance
- [ ] No memory leaks (check with DevTools)
- [ ] Observers are disconnected when needed
- [ ] No excessive DOM queries
- [ ] Smooth animations (if any)
- [ ] Fast initial render

### Multi-Module Testing
- [ ] Works with other common modules
- [ ] Doesn't conflict with global modules
- [ ] CSS specificity doesn't override others
- [ ] Unique naming for stored data

### Documentation
- [ ] Clear description with examples
- [ ] All options documented
- [ ] Screenshot provided
- [ ] Version number correct
- [ ] Creator name added
- [ ] Link to discussion/docs added

### Code Quality
- [ ] No hardcoded values (use config)
- [ ] Proper error handling
- [ ] Console logs removed (or debug-only)
- [ ] Code is commented
- [ ] YAML is properly indented
- [ ] No sensitive data in code

---

## Code Snippets Library

### Snippet 1: Complete Module Template

```yaml
module_template:
    name: "Module Template"
    version: "v1.0.0"
    creator: "Your Name"
    link: "https://github.com/..."
    
    supported:
        - button
        - climate
        - cover
    
    description: |
        <p>Your module description here.</p>
        <br>
        <p><b>Example configuration:</b></p>
        <code-block><pre>
        module_template:
            option1: value1
            option2: value2
        </pre></code-block>
    
    code: |
        /* CSS styles here */
        .bubble-icon {
            /* Your styles */
        }
        
        ${(() => {
            // Prevent double execution
            if (card.dataset.moduleTemplateApplied) return;
            card.dataset.moduleTemplateApplied = 'true';
            
            // Get configuration
            const config = this.config.module_template || {};
            
            // Error handling
            try {
                // Your JavaScript here
                const element = card.querySelector('.bubble-icon');
                if (element) {
                    element.style.color = config.color || 'red';
                }
            } catch (error) {
                console.error('Module error:', error);
            }
        })()}
    
    editor:
        - type: expandable
          title: "Settings"
          icon: "mdi:cog"
          schema:
              - name: color
                label: "Icon Color"
                selector:
                    ui_color:
                        default_color: accent
```

### Snippet 2: Conditional Badge

```javascript
${(() => {
    if (card.dataset.badgeApplied) return;
    card.dataset.badgeApplied = 'true';
    
    const config = this.config.my_badge || {};
    const container = card.querySelector('.bubble-icon-container');
    if (!container) return;
    
    // Create or update badge
    let badge = card._myBadge;
    if (!badge) {
        badge = document.createElement('div');
        badge.className = 'my-badge';
        badge.style.cssText = `
            position: absolute;
            top: -4px;
            right: -4px;
            background: var(--accent-color);
            color: white;
            border-radius: 10px;
            padding: 2px 6px;
            font-size: 10px;
            z-index: 1;
        `;
        container.appendChild(badge);
        card._myBadge = badge;
    }
    
    // Update badge based on condition
    const stateObj = hass.states[config.entity];
    if (stateObj && checkConditionsMet(config.condition, hass)) {
        badge.textContent = config.text || stateObj.state;
        badge.style.display = 'block';
    } else {
        badge.style.display = 'none';
    }
})()}
```

### Snippet 3: Dropdown Customization

```javascript
${(() => {
    if (card._dropdownCustomized) return;
    card._dropdownCustomized = true;
    
    const config = this.config.custom_dropdown || {};
    const dropdown = card.querySelector('ha-select');
    if (!dropdown) return;
    
    const applyCustomization = () => {
        const items = dropdown.querySelectorAll('mwc-list-item');
        if (items.length === 0) {
            setTimeout(applyCustomization, 50);
            return;
        }
        
        config.items?.forEach((itemConfig, index) => {
            const item = items[itemConfig.position - 1];
            if (!item) return;
            
            // Clear existing content
            Array.from(item.childNodes).forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) node.remove();
            });
            Array.from(item.children).forEach(child => {
                if (child.tagName === 'HA-ICON') child.remove();
            });
            
            // Add custom content
            if (itemConfig.name) {
                item.appendChild(document.createTextNode(itemConfig.name));
            }
            
            if (itemConfig.icon) {
                const icon = document.createElement('ha-icon');
                icon.icon = itemConfig.icon;
                icon.slot = 'graphic';
                if (itemConfig.color) {
                    icon.style.color = itemConfig.color;
                }
                item.appendChild(icon);
            }
        });
    };
    
    applyCustomization();
})()}
```

### Snippet 4: State-Based Styling

```javascript
${(() => {
    const entity = hass.states[this.config.entity];
    if (!entity) return '';
    
    const state = entity.state;
    const brightness = entity.attributes.brightness;
    
    // Different styles based on state
    if (state === 'on') {
        if (brightness > 200) {
            return '.bubble-button-background { background: yellow !important; }';
        } else {
            return '.bubble-button-background { background: orange !important; }';
        }
    } else {
        return '.bubble-button-background { background: gray !important; }';
    }
})()}
```

### Snippet 5: Multi-Entity Display

```javascript
${(() => {
    if (card.dataset.multiEntityApplied) return;
    card.dataset.multiEntityApplied = 'true';
    
    const config = this.config.multi_entity || {};
    const stateElement = card.querySelector('.bubble-state');
    if (!stateElement) return;
    
    const values = (config.entities || [])
        .map(entityConfig => {
            const entity = hass.states[entityConfig.entity];
            if (!entity) return null;
            
            let value;
            if (entityConfig.attribute) {
                value = hass.formatEntityAttributeValue(entity, entityConfig.attribute);
            } else {
                value = hass.formatEntityState(entity);
            }
            
            if (!value || value === 'unknown' || value === 'unavailable') {
                return null;
            }
            
            const icon = entityConfig.icon 
                ? `<ha-icon icon="${entityConfig.icon}" style="--mdc-icon-size:12px;"></ha-icon>` 
                : '';
            
            return `${icon}${value}`;
        })
        .filter(v => v !== null);
    
    stateElement.innerHTML = values.join(' • ');
})()}
```

### Snippet 6: Progress Ring

```javascript
${(() => {
    if (card.dataset.progressRingApplied) return;
    card.dataset.progressRingApplied = 'true';
    
    const config = this.config.progress_ring || {};
    const iconContainer = card.querySelector('.bubble-icon-container');
    if (!iconContainer) return;
    
    // Get progress value (0-100)
    const entity = hass.states[config.entity];
    const progress = parseFloat(entity?.state) || 0;
    
    // Create SVG
    let svg = iconContainer.querySelector('.progress-ring-svg');
    if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'progress-ring-svg');
        svg.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
        `;
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', '50%');
        circle.setAttribute('cy', '50%');
        circle.setAttribute('r', '45%');
        circle.setAttribute('fill', 'none');
        circle.setAttribute('stroke', 'var(--accent-color)');
        circle.setAttribute('stroke-width', '3');
        circle.setAttribute('stroke-dasharray', '283');
        circle.setAttribute('stroke-dashoffset', '283');
        circle.setAttribute('transform', 'rotate(-90 50 50)');
        circle.style.transition = 'stroke-dashoffset 0.3s ease';
        
        svg.appendChild(circle);
        iconContainer.appendChild(svg);
    }
    
    // Update progress
    const circle = svg.querySelector('circle');
    const offset = 283 - (283 * progress / 100);
    circle.setAttribute('stroke-dashoffset', offset);
})()}
```

### Snippet 7: Animated Icon on State Change

```javascript
${(() => {
    const entity = hass.states[this.config.entity];
    const isOn = entity?.state === 'on';
    
    return `
        .bubble-icon {
            animation: ${isOn ? 'spin 2s linear infinite' : 'none'} !important;
        }
        
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
    `;
})()}
```

---

## Important Notes from Official Documentation

### Module Code Execution Context

Your module's code works exactly the same way as the code in the `styles` section of a card. All the same variables and functions from the Templates section are available:

**Available in Module Code:**
- `card` - The card element
- `hass` - Home Assistant object with states and services
- `this.config` - Card configuration including module config
- `checkConditionsMet()` - Built-in function for condition checking
- `entity` - The card's main entity state object
- All JavaScript template features

### Configuration Access Pattern

Always use optional chaining and provide defaults:

```javascript
const config = this.config.module_id || {};
const myValue = this.config.module_id?.field_name || 'default';
```

Where:
- `module_id` = Your module's unique identifier
- `field_name` = The `name` property from your editor schema

### Array vs Object Configuration

When Home Assistant reformats your config, arrays may become objects:

```javascript
// Handle both array and object
let entityList = config;
if (!Array.isArray(config)) {
    entityList = Object.values(config).filter(
        item => typeof item === "object" && item.entity
    );
}
```

### Template Placement Rules

**CRITICAL:** All templates that are **NOT** modifying a CSS property must be placed at the end of your code!

```javascript
// ❌ WRONG - Icon change before CSS
${(() => {
    card.querySelector('.icon').icon = 'mdi:new-icon';
})()}

.bubble-icon { color: red; }

// ✅ CORRECT - CSS first, then icon change
.bubble-icon { color: red; }

${(() => {
    card.querySelector('.icon').icon = 'mdi:new-icon';
})()}
```

### Browser Console for Debugging

Always check your browser console during development:

```javascript
${(() => {
    console.log('Module loaded:', this.config.module_id);
    console.log('Config:', this.config.module_id);
    // Your code here
})()}
```

### Editor Schema: Important Notes

1. **Not all selectors tested**: Some Home Assistant selectors might not work correctly with Bubble Card modules. Report issues on GitHub.

2. **Optional chaining required**: Always use `?.` when accessing nested config values

3. **Default values recommended**: Use `||` operator for fallback values

4. **Type safety**: Check types before using values:
```javascript
if (typeof config.value === 'string') {
    // Safe to use as string
}
```

### Module File Structure

Modules must be stored in `/config/www/bubble/bubble-modules.yaml` (or your configured path).

**File format:**
```yaml
module_id_1:
    name: "Module Name"
    # ... module definition

module_id_2:
    name: "Another Module"
    # ... module definition
```

### Global vs Card-Specific Modules

**Global modules** (apply to all cards):
- Set in Module Editor's "My Modules" tab
- Can be excluded per-card using exclusion list
- Useful for theme-wide styling

**Card-specific modules**:
- Set in individual card settings
- Only affect that specific card
- Override global module styles

### Module Priority

When multiple modules apply to the same card:
1. Global modules execute first
2. Card-specific modules execute last
3. Later modules can override earlier ones
4. CSS specificity rules apply

### Supported vs Unsupported Cards

```yaml
supported:
    - button
    - climate
    - cover
    - media-player
    - pop-up
    - select

unsupported:
    - separator
    - horizontal-buttons-stack
```

Or use `supported: ["all"]` for all card types.

### Module Sharing Best Practices

When sharing modules to the Module Store:

1. **Provide clear description** with HTML formatting
2. **Include screenshot** - First image is used in Module Store
3. **Add usage examples** in YAML format
4. **Test on multiple card types** before publishing
5. **Version properly** (v1.0.0, v1.1.0, etc.)
6. **Document all config options** in description
7. **Include link** to GitHub discussion or documentation

### Advanced Selectors Available

Beyond basic selectors, these are available:

- `template` - Jinja template selector (no additional options)
- `file` - File selector with accept filter
- `qr_code` - QR code data input
- `conversation_agent` - AI conversation agent selector
- `duration` - Time duration with enable_day option
- `dashboard` - Dashboard selector with include filter
- `floor` - Floor selector (no options)
- `backup` - Backup selector with integration filter
- `assistance` - Assistance pipeline selector
- `label` - Label selector with multiple option
- `language` - Language selector (no options)
- `schedule` - Schedule selector (no options)

### Home Assistant Formatting Helpers

Use HA's built-in formatters:

```javascript
// Format entity state
hass.formatEntityState(stateObj)

// Format entity attribute
hass.formatEntityAttributeValue(stateObj, 'attribute_name')

// Render Jinja template (if available)
hass.renderTemplate?.(template, {
    state: stateObj.state,
    attributes: stateObj.attributes,
    entity: stateObj
})
```

### CSS Variable Usage

Leverage HA's color system:

```css
/* Theme colors */
var(--primary-color)
var(--accent-color)
var(--red-color)
var(--blue-color)
var(--green-color)

/* BubbleCard specific */
var(--bubble-icon-border-radius, 50%)
var(--bubble-border-radius, 32px)
var(--bubble-icon-size, 24px)

/* Dynamic usage */
background: var(--${color}-color);
```

### Service Call Pattern

```javascript
// Execute HA service
hass.callService(domain, serviceName, serviceData, target);

// Example
hass.callService('light', 'turn_on', {
    brightness: 255,
    rgb_color: [255, 0, 0]
}, {
    entity_id: 'light.living_room'
});
```

### Navigation Pattern

```javascript
// Method 1: History API (recommended)
if (typeof history !== 'undefined' && history.pushState) {
    history.pushState(null, null, '/lovelace/lights');
    window.dispatchEvent(new PopStateEvent('popstate'));
}

// Method 2: Direct navigation
window.location.href = '/lovelace/lights';

// Method 3: Hash navigation (for pop-ups)
window.location.hash = '#pop-up-name';
```

### Common Pitfalls

1. **Forgetting `!important`** in CSS overrides
2. **Not using optional chaining** for config access
3. **Placing templates before CSS** (wrong order)
4. **Not handling array→object conversion** by HA
5. **Missing quotes in JavaScript config** (not YAML!)
6. **Forgetting commas** in JavaScript objects
7. **Not checking browser console** for errors
8. **Using `innerHTML` without sanitization** concerns

### Performance Tips

1. **Reuse elements** instead of recreating
2. **Store references** to frequently accessed elements
3. **Use event delegation** for multiple elements
4. **Debounce** frequent updates
5. **Check if element exists** before manipulation
6. **Disconnect observers** when not needed
7. **Use CSS transforms** over position changes
8. **Minimize DOM queries** with stored references

---

## Additional Resources

- [BubbleCard GitHub Repository](https://github.com/Clooos/Bubble-Card)
- [Editor Schema Complete Documentation](https://github.com/Clooos/Bubble-Card/blob/main/src/modules/editor-schema-docs.md)
- [Module Store - Community Modules](https://github.com/Clooos/Bubble-Card/discussions/categories/share-your-modules)
- [Share Custom Styles & Dashboards](https://github.com/Clooos/Bubble-Card/discussions/categories/share-your-custom-styles-templates-and-dashboards)
- [Home Assistant Community Forum](https://community.home-assistant.io/t/bubble-card-a-minimalist-card-collection-for-home-assistant-with-a-nice-pop-up-touch/609678)
- [Bubble Card Reddit Community](https://www.reddit.com/r/BubbleCard/)
- [Clooos YouTube Channel](https://www.youtube.com/@cloooos)
- [Home Assistant Form Types](https://github.com/home-assistant/frontend/blob/main/src/components/ha-form/types.ts)
- [Home Assistant Selectors](https://github.com/home-assistant/frontend/blob/main/src/data/selector.ts)

---

## Version History

- **v2.0.0** (Nov 7, 2025) - MAJOR UPDATE: Merged Editor Reference
  - ✅ **Merged complete BUBBLECARD_EDITOR_REFERENCE.md into this document**
  - ✅ **Comprehensive Editor Schema section** with all selector types
  - ✅ **Editor formatting rules** with indentation standards
  - ✅ **Multiple editor structure formats** (settings, expandable, constant)
  - ✅ **Complete selector documentation** (10+ working selectors)
  - ✅ **Unsupported selectors list** (25+ HA selectors not available)
  - ✅ **4 complete editor examples** (flat, expandable, object, nested)
  - ✅ **Editor best practices** and troubleshooting
  - ✅ **Quick reference tables** for selectors and indentation
  - ✅ **Common editor formatting mistakes** guide
  - All editor documentation now in one comprehensive file

- **v1.1.0** (Nov 6, 2025) - Added YAML Formatting Standards
  - ✅ **Complete YAML formatting section** with 7 critical rules
  - ✅ **Pre-submission checklist** for module publishing
  - ✅ **Common formatting mistakes table**
  - ✅ **Visual indentation guide** with exact spacing
  - Module Store compatibility documentation

- **v1.0.0** (Nov 6, 2025) - Initial comprehensive reference
  - Complete module structure documentation
  - All common patterns from real modules
  - Advanced patterns (global singleton, timers, user exclusions)
  - Development workflow and testing checklist
  - Troubleshooting guide
  - Code snippets library

---

**End of Reference Document**

*Last Updated: November 7, 2025*  
*Version: 2.0.0*
