# MTEC Suite: Complete Angular Libraries for Spring Data REST Development

A comprehensive suite of four powerful Angular libraries **personally created by Edmar Fagundes** while working on great enterprise projects that required rapid development acceleration. These libraries provide ready-to-use components and utilities that eliminate the need to write boilerplate code for common CRUD operations, born from real-world necessity and refined through production use.

## 🚀 Overview

The MTEC Suite contains four specialized Angular libraries built with Angular 14 and PrimeNG, designed to work seamlessly with Spring Data REST backends:

1. **@magmatec/mtec-auto-message-generic** (v0.0.6) - Automatic form validation and success/error message handling
2. **@magmatec/mtec-generic-message-loading** (v0.0.8) - Loading state management and user feedback
3. **@magmatec/mtec-magic-crud** (v0.0.20) - Complete CRUD operations with automatic form generation
4. **@magmatec/mtec-simple-table-generic** (v0.1.33) - Generic data table with sorting, filtering, and pagination

## 🏢 About the Name "MTEC"

The name "MTEC" is derived from **Magma Tecnologia**, which was Edmar Fagundes' registered company. The naming convention follows this pattern:

- **M**agma **Tec**nologia → **MTec**
- NPM scope: `@magmatec` (Magma Tec)
- Library prefixes: `mtec-*`

This branding reflects the company's identity and makes it clear that these are official Magma Tecnologia libraries, developed with enterprise-grade quality and reliability.

## 🎯 Key Features

- **Metadata-Driven Development**: Uses class metadata to automatically generate forms and tables
- **Spring Data REST Integration**: Built specifically for hypermedia-based APIs
- **PrimeNG Components**: Leverages PrimeNG for consistent, professional UI components
- **TypeScript Support**: Full TypeScript support with comprehensive interfaces
- **Reactive Forms**: Built on Angular's reactive forms architecture
- **Lazy Loading**: Efficient data loading with pagination support

## 📚 Library Details

### 1. Auto Message Generic
Automatically handles form validation messages and success/error notifications from CRUD operations. Integrates with services to provide real-time feedback to users.

**Key Features:**
- Automatic validation message display
- Success/error message handling
- Integration with CRUD service subjects
- Configurable message filtering

### 2. Generic Message Loading
Manages loading states across HTTP requests and provides user feedback during data operations.

**Key Features:**
- Global loading state management
- Automatic loading message display
- Request tracking and coordination
- PrimeNG message integration

### 3. Magic CRUD
The flagship library that provides complete CRUD functionality with automatic form generation based on class metadata.

**Key Features:**
- Automatic form generation from class metadata
- Complete CRUD operations (Create, Read, Update, Delete)
- Integration with Spring Data REST services
- Field type detection and appropriate input controls
- Validation support
- File upload handling

### 4. Simple Table Generic
A powerful, configurable data table component with advanced features for data display and manipulation.

**Key Features:**
- Configurable columns with custom renderers
- Sorting (single/multiple column)
- Filtering and search
- Lazy loading with pagination
- Row selection and actions
- Custom cell formatting
- Caching for performance

## 🏗️ Architecture

The MTEC Suite is built around a metadata-driven architecture that requires class metadata to function properly. The metadata system allows the libraries to:

- Automatically detect field types and validation rules
- Generate appropriate form controls
- Configure table columns and behaviors
- Handle relationships between entities
- Manage API interactions

## 🔧 Complete Development Ecosystem

The MTEC Suite is part of a larger development ecosystem created by Edmar Fagundes:

- **[MTEC Suite](https://github.com/EdmarFn/libsangularedmar)**: Angular libraries for rapid CRUD development
- **[TypeTracker](https://github.com/EdmarFn/TypeTracker)**: VS Code extension for automatic metadata generation
- **[Albertus](https://github.com/EdmarFn/Albertus)**: Real-world example of the complete ecosystem in action

This ecosystem demonstrates how metadata-driven development can accelerate complex application development while maintaining enterprise-grade quality.

## 📋 Prerequisites

- **Angular**: 14.x or higher
- **PrimeNG**: 14.x or higher
- **PrimeIcons**: 5.x or higher
- **TypeScript**: 4.x or higher
- **Spring Data REST Backend**: APIs following HATEOAS principles

## 🛠️ Installation

### 1. Install the Libraries

```bash
npm install @magmatec/mtec-auto-message-generic@0.0.6
npm install @magmatec/mtec-generic-message-loading@0.0.8
npm install @magmatec/mtec-magic-crud@0.0.20
npm install @magmatec/mtec-simple-table-generic@0.1.33
```

### 2. Install Peer Dependencies

```bash
npm install primeng@^14.0.0-rc.1
npm install primeicons@^5.0.0
npm install ng2-currency-mask@^13.0.3
npm install moment@^2.29.4
```

### 3. Import Modules

```typescript
import { MtecAutoMessageGenericModule } from '@magmatec/mtec-auto-message-generic';
import { MtecGenericMessageLoadingModule } from '@magmatec/mtec-generic-message-loading';
import { MtecMagicCrudModule } from '@magmatec/mtec-magic-crud';
import { MtecSimpleTableGenericModule } from '@magmatec/mtec-simple-table-generic';

@NgModule({
  imports: [
    MtecAutoMessageGenericModule,
    MtecGenericMessageLoadingModule,
    MtecMagicCrudModule,
    MtecSimpleTableGenericModule
  ]
})
export class AppModule { }
```

## 🎨 Usage Examples

## 🌟 Real-World Usage: Albertus Project

The MTEC Suite has been successfully used in production environments. A notable example is the **[Albertus](https://github.com/EdmarFn/Albertus)** project - a comprehensive laboratory examination management system designed specifically for examination laboratories in Brazil.

**Albertus Project Highlights:**
- **Built with**: Angular 14 + Spring Boot + Spring Data REST
- **MTEC Suite Integration**: All four libraries were used together to accelerate development
- **Result**: Streamlined laboratory workflows, sample management, and result reporting processes
- **Architecture**: Monolithic application with Spring Data REST backend and Angular frontend
- **Development**: Primarily developed by Edmar Fagundes, demonstrating the suite's effectiveness for single-developer projects

This real-world implementation showcases how the MTEC Suite can accelerate development of complex enterprise applications while maintaining high code quality and performance.

### Basic CRUD Component

```typescript
import { Component } from '@angular/core';
import { RepositoryMetadata, MetadataClass } from '@magmatec/mtec-magic-crud';

@Component({
  selector: 'app-user-crud',
  template: `
    <mtec-magic-crud
      [repositoryMetadata]="repositoryMetadata"
      [metadataClass]="metadataClass">
    </mtec-magic-crud>
  `
})
export class UserCrudComponent {
  repositoryMetadata: RepositoryMetadata;
  metadataClass: MetadataClass;

  constructor() {
    // Initialize metadata (see metadata generation section)
  }
}
```

### Generic Table Component

```typescript
import { Component } from '@angular/core';
import { ConfiguracaoColuna, ConfiguracaoColunaBuilder } from '@magmatec/mtec-simple-table-generic';

@Component({
  selector: 'app-user-table',
  template: `
    <mt-simple-table-generic
      [colunas]="colunas"
      [serviceComPaginacao]="userService">
    </mt-simple-table-generic>
  `
})
export class UserTableComponent {
  colunas: ConfiguracaoColuna[];

  constructor() {
    this.colunas = [
      ConfiguracaoColunaBuilder
        .create('id', 'ID')
        .setWidth('80px')
        .build(),
      ConfiguracaoColunaBuilder
        .create('name', 'Name')
        .setSortable(true)
        .build(),
      ConfiguracaoColunaBuilder
        .create('email', 'Email')
        .setSortable(true)
        .build()
    ];
  }
}
```

### Auto Message Component

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-user-form',
  template: `
    <form #userForm="ngForm">
      <!-- form fields -->
    </form>
    
    <app-auto-message-generic
      [formularioToIspectValidationMessages]="userForm"
      [serviceComSubjectsParaCrud]="userService">
    </app-auto-message-generic>
  `
})
export class UserFormComponent {
  // Component logic
}
```

## 🔍 Metadata Generation

The MTEC Suite requires class metadata to function properly. It's recommended to use **[TypeTracker](https://github.com/EdmarFn/TypeTracker)** to generate this metadata automatically.

### Using TypeTracker

1. **Install TypeTracker**:
   ```bash
   npm install -g typetracker
   ```

2. **Generate Metadata**:
   ```bash
   typetracker generate --input ./src/models --output ./src/metadata
   ```

3. **Import and Use**:
   ```typescript
   import { RepositoryMetadata, MetadataClass } from './metadata';

   // Use in your components
   ```

**Note**: TypeTracker is a Visual Studio Code extension created by Edmar Fagundes that automatically generates metadata classes for TypeScript projects, addressing the fundamental limitation of TypeScript where class metadata is not preserved at runtime.

### Manual Metadata Creation

If you prefer to create metadata manually, you can use the decorators provided by the libraries:

```typescript
import { Field, RepositoryMetadata, MetadataClass } from '@magmatec/mtec-magic-crud';

@RepositoryMetadata({
  baseUrl: '/api/users',
  resourceName: 'users'
})
export class User {
  @Field({
    type: 'string',
    label: 'Name',
    required: true,
    maxLength: 100
  })
  name: string;

  @Field({
    type: 'email',
    label: 'Email',
    required: true
  })
  email: string;
}
```

## 🎯 Best Practices

1. **Use TypeTracker**: Automatically generate metadata to avoid manual configuration errors
2. **Follow Naming Conventions**: Use consistent naming for your model classes and properties
3. **Implement Interfaces**: Implement the required interfaces for your services and models
4. **Handle Errors**: Always implement proper error handling in your services
5. **Optimize Performance**: Use lazy loading for large datasets
6. **Test Thoroughly**: Test your components with various data scenarios
7. **Leverage the Suite**: Use all four libraries together for maximum development acceleration

## 🔗 Service Integration

Your services should implement the required interfaces to work with these libraries:

```typescript
import { ServiceComPaginacaoESubjects } from '@magmatec/mtec-simple-table-generic';
import { ServiceWithSubjectForCrud } from '@magmatec/mtec-auto-message-generic';

@Injectable()
export class UserService implements ServiceComPaginacaoESubjects, ServiceWithSubjectForCrud<User> {
  // Implement required methods
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Metadata Not Found**: Ensure your classes have proper metadata decorators
2. **Service Integration**: Verify your services implement the required interfaces
3. **PrimeNG Version**: Ensure you're using compatible PrimeNG version
4. **Angular Version**: The MTEC Suite requires Angular 14+

### Debug Mode

Enable debug mode to see detailed information about metadata processing:

```typescript
// In your environment files
export const environment = {
  production: false,
  debugMetadata: true
};
```

## 📖 API Documentation

For detailed API documentation, refer to the individual library packages:

- [Auto Message Generic API](./magmatec/mtec-auto-message-generic/README.md)
- [Generic Message Loading API](./magmatec/mtec-generic-message-loading/README.md)
- [Magic CRUD API](./magmatec/mtec-magic-crud/README.md)
- [Simple Table Generic API](./magmatec/mtec-simple-table-generic/README.md)

## 🏆 About the Developer

**Edmar Fagundes** is a Senior Full Stack Software Engineer with extensive experience in:

- **Frontend**: Angular, TypeScript, PrimeNG, modern web technologies
- **Backend**: Spring Boot, Spring Data REST, Java
- **Architecture**: Microservices, REST APIs, HATEOAS
- **Development**: Metadata-driven development, code generation, automation

This project demonstrates advanced software engineering skills including:
- Library design and architecture
- Metadata-driven development patterns
- Integration with enterprise frameworks
- Performance optimization
- Code reusability and maintainability

## 📚 Project History

The MTEC Suite was born from **Edmar Fagundes'** real-world experience while working on **great projects** that required rapid development acceleration. Facing the challenge of building large-scale applications single-handedly, Edmar recognized the critical need for automation and reusable components to meet demanding project deadlines.

**The Challenge:**
While working on significant enterprise projects, Edmar found himself repeatedly writing the same boilerplate code for CRUD operations, form handling, and data management. This repetitive work was slowing down development and preventing focus on the unique business logic that made each project valuable.

**The Solution:**
Edmar developed this comprehensive library ecosystem using Spring Data REST as the backend foundation and **[TypeTracker](https://github.com/EdmarFn/TypeTracker)** for metadata generation. The result was a suite that could automatically generate forms, handle CRUD operations, manage data tables, and provide user feedback - all while maintaining enterprise-grade quality and performance.

**Complete Ecosystem:**
- **MTEC Suite**: Angular libraries for rapid development
- **TypeTracker**: VS Code extension for metadata generation
- **Spring Data REST**: Backend foundation for hypermedia APIs

**Timeline:**
- **2017**: Initial development began while working on major projects that needed faster development cycles
- **2017-2024**: Continuous evolution and improvement based on real-world usage in production environments
- **2024**: Migration from private GitLab repository to public showcase to demonstrate professional capabilities

The suite was originally developed to accelerate large-scale project development, allowing Edmar to build complex applications efficiently through automation and reusable components. This project showcases the power of metadata-driven development and the efficiency gains possible through well-designed library ecosystems, all born from practical necessity in real enterprise projects.

## 🏢 Company Background

**Magma Tecnologia** was Edmar Fagundes' registered company, specializing in software development and technology solutions. The MTEC Suite represents **Edmar's personal commitment** to solving real-world development challenges through innovative approaches.

**Edmar's Vision:**
While leading development teams and working on enterprise projects, Edmar identified the need for a comprehensive solution that could eliminate repetitive coding tasks. The MTEC Suite embodies his philosophy of building tools that developers actually need, based on real project requirements.

**Company Commitment:**
- **Innovation**: Metadata-driven development approaches pioneered by Edmar
- **Efficiency**: Reusable components that accelerate development by 10x
- **Quality**: Enterprise-grade libraries built with best practices learned from production use
- **Integration**: Seamless Spring Data REST and Angular integration perfected through real projects
- **Completeness**: A full suite of tools for end-to-end development, created by someone who's been there

## 📄 License

This project is proprietary software. All rights reserved.

---

*Built with ❤️ by Edmar Fagundes for Magma Tecnologia - The MTEC Suite*
