import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
import os
from sklearn.model_selection import train_test_split
import numpy as np

# Custom Dataset Class with Multi-Task Labels
class AccidentDataset(Dataset):
    def __init__(self, image_paths, vehicle_labels, injury_labels, transform=None):
        self.image_paths = image_paths
        self.vehicle_labels = vehicle_labels
        self.injury_labels = injury_labels
        self.transform = transform
    
    def __len__(self):
        return len(self.image_paths)
    
    def __getitem__(self, idx):
        img_path = self.image_paths[idx]
        image = Image.open(img_path).convert('RGB')
        vehicle_label = self.vehicle_labels[idx]
        injury_label = self.injury_labels[idx]
        
        if self.transform:
            image = self.transform(image)
        
        return image, vehicle_label, injury_label

# Multi-Task CNN Model Architecture
class AccidentSeverityCNN(nn.Module):
    def __init__(self, num_vehicle_classes=4, num_injury_classes=5):
        """
        Multi-task CNN for accident severity classification
        num_vehicle_classes: 4 (None, Minor, Moderate, Severe damage)
        num_injury_classes: 5 (None, Minor, Moderate, Severe, Critical injuries)
        """
        super(AccidentSeverityCNN, self).__init__()
        
        # Shared convolutional backbone
        self.conv1 = nn.Conv2d(3, 32, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm2d(32)
        self.conv2 = nn.Conv2d(32, 64, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm2d(64)
        
        self.conv3 = nn.Conv2d(64, 128, kernel_size=3, padding=1)
        self.bn3 = nn.BatchNorm2d(128)
        self.conv4 = nn.Conv2d(128, 128, kernel_size=3, padding=1)
        self.bn4 = nn.BatchNorm2d(128)
        
        self.conv5 = nn.Conv2d(128, 256, kernel_size=3, padding=1)
        self.bn5 = nn.BatchNorm2d(256)
        self.conv6 = nn.Conv2d(256, 256, kernel_size=3, padding=1)
        self.bn6 = nn.BatchNorm2d(256)
        
        # Additional layer for better feature extraction
        self.conv7 = nn.Conv2d(256, 512, kernel_size=3, padding=1)
        self.bn7 = nn.BatchNorm2d(512)
        
        # Pooling and activation
        self.pool = nn.MaxPool2d(2, 2)
        self.relu = nn.ReLU()
        self.dropout = nn.Dropout(0.5)
        
        # Shared fully connected layers
        self.shared_fc = nn.Linear(512 * 14 * 14, 1024)
        
        # Vehicle damage branch
        self.vehicle_fc1 = nn.Linear(1024, 256)
        self.vehicle_fc2 = nn.Linear(256, num_vehicle_classes)
        
        # Human injury branch
        self.injury_fc1 = nn.Linear(1024, 256)
        self.injury_fc2 = nn.Linear(256, num_injury_classes)
    
    def forward(self, x):
        # Shared backbone
        # Block 1
        x = self.relu(self.bn1(self.conv1(x)))
        x = self.relu(self.bn2(self.conv2(x)))
        x = self.pool(x)
        
        # Block 2
        x = self.relu(self.bn3(self.conv3(x)))
        x = self.relu(self.bn4(self.conv4(x)))
        x = self.pool(x)
        
        # Block 3
        x = self.relu(self.bn5(self.conv5(x)))
        x = self.relu(self.bn6(self.conv6(x)))
        x = self.pool(x)
        
        # Block 4
        x = self.relu(self.bn7(self.conv7(x)))
        x = self.pool(x)
        
        # Flatten
        x = x.view(x.size(0), -1)
        
        # Shared representation
        shared = self.relu(self.shared_fc(x))
        shared = self.dropout(shared)
        
        # Vehicle damage prediction
        vehicle = self.relu(self.vehicle_fc1(shared))
        vehicle = self.dropout(vehicle)
        vehicle_out = self.vehicle_fc2(vehicle)
        
        # Human injury prediction
        injury = self.relu(self.injury_fc1(shared))
        injury = self.dropout(injury)
        injury_out = self.injury_fc2(injury)
        
        return vehicle_out, injury_out

# Data preprocessing transforms
def get_transforms(train=True):
    if train:
        return transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(10),
            transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
            transforms.RandomAffine(degrees=0, translate=(0.1, 0.1)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])
    else:
        return transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                               std=[0.229, 0.224, 0.225])
        ])

# Multi-task loss function
class MultiTaskLoss(nn.Module):
    def __init__(self, vehicle_weight=1.0, injury_weight=1.0):
        super(MultiTaskLoss, self).__init__()
        self.vehicle_weight = vehicle_weight
        self.injury_weight = injury_weight
        self.vehicle_criterion = nn.CrossEntropyLoss()
        self.injury_criterion = nn.CrossEntropyLoss()
    
    def forward(self, vehicle_pred, injury_pred, vehicle_target, injury_target):
        vehicle_loss = self.vehicle_criterion(vehicle_pred, vehicle_target)
        injury_loss = self.injury_criterion(injury_pred, injury_target)
        total_loss = self.vehicle_weight * vehicle_loss + self.injury_weight * injury_loss
        return total_loss, vehicle_loss, injury_loss

# Training function
def train_model(model, train_loader, criterion, optimizer, device):
    model.train()
    running_loss = 0.0
    running_vehicle_loss = 0.0
    running_injury_loss = 0.0
    vehicle_correct = 0
    injury_correct = 0
    total = 0
    
    for images, vehicle_labels, injury_labels in train_loader:
        images = images.to(device)
        vehicle_labels = vehicle_labels.to(device)
        injury_labels = injury_labels.to(device)
        
        optimizer.zero_grad()
        vehicle_outputs, injury_outputs = model(images)
        
        loss, v_loss, i_loss = criterion(vehicle_outputs, injury_outputs, 
                                         vehicle_labels, injury_labels)
        loss.backward()
        optimizer.step()
        
        running_loss += loss.item()
        running_vehicle_loss += v_loss.item()
        running_injury_loss += i_loss.item()
        
        _, vehicle_pred = vehicle_outputs.max(1)
        _, injury_pred = injury_outputs.max(1)
        total += vehicle_labels.size(0)
        vehicle_correct += vehicle_pred.eq(vehicle_labels).sum().item()
        injury_correct += injury_pred.eq(injury_labels).sum().item()
    
    epoch_loss = running_loss / len(train_loader)
    vehicle_acc = 100. * vehicle_correct / total
    injury_acc = 100. * injury_correct / total
    v_loss_avg = running_vehicle_loss / len(train_loader)
    i_loss_avg = running_injury_loss / len(train_loader)
    
    return epoch_loss, vehicle_acc, injury_acc, v_loss_avg, i_loss_avg

# Validation function
def validate_model(model, val_loader, criterion, device):
    model.eval()
    running_loss = 0.0
    running_vehicle_loss = 0.0
    running_injury_loss = 0.0
    vehicle_correct = 0
    injury_correct = 0
    total = 0
    
    with torch.no_grad():
        for images, vehicle_labels, injury_labels in val_loader:
            images = images.to(device)
            vehicle_labels = vehicle_labels.to(device)
            injury_labels = injury_labels.to(device)
            
            vehicle_outputs, injury_outputs = model(images)
            loss, v_loss, i_loss = criterion(vehicle_outputs, injury_outputs, 
                                            vehicle_labels, injury_labels)
            
            running_loss += loss.item()
            running_vehicle_loss += v_loss.item()
            running_injury_loss += i_loss.item()
            
            _, vehicle_pred = vehicle_outputs.max(1)
            _, injury_pred = injury_outputs.max(1)
            total += vehicle_labels.size(0)
            vehicle_correct += vehicle_pred.eq(vehicle_labels).sum().item()
            injury_correct += injury_pred.eq(injury_labels).sum().item()
    
    epoch_loss = running_loss / len(val_loader)
    vehicle_acc = 100. * vehicle_correct / total
    injury_acc = 100. * injury_correct / total
    v_loss_avg = running_vehicle_loss / len(val_loader)
    i_loss_avg = running_injury_loss / len(val_loader)
    
    return epoch_loss, vehicle_acc, injury_acc, v_loss_avg, i_loss_avg

# Main training pipeline
def main():
    # Configuration
    num_vehicle_classes = 4  # None, Minor, Moderate, Severe (vehicle damage)
    num_injury_classes = 5   # None, Minor, Moderate, Severe, Critical (human injuries)
    batch_size = 32
    num_epochs = 50
    learning_rate = 0.001
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    
    # Load your data (modify this section based on your data structure)
    # Example data structure:
    # data/
    #   images/
    #     accident_001.jpg
    #     accident_002.jpg
    #   labels.csv (with columns: image_name, vehicle_severity, injury_severity)
    
    # Placeholder for loading data - replace with your actual data loading
    # image_paths = [...]  # List of image file paths
    # vehicle_labels = [...]  # List of vehicle damage labels (0, 1, 2, 3)
    # injury_labels = [...]  # List of injury severity labels (0, 1, 2, 3, 4)
    
    # Split data
    # train_paths, val_paths, train_vehicle, val_vehicle, train_injury, val_injury = train_test_split(
    #     image_paths, vehicle_labels, injury_labels, 
    #     test_size=0.2, random_state=42, stratify=injury_labels
    # )
    
    # Create datasets and dataloaders
    # train_dataset = AccidentDataset(train_paths, train_vehicle, train_injury,
    #                                 transform=get_transforms(train=True))
    # val_dataset = AccidentDataset(val_paths, val_vehicle, val_injury,
    #                               transform=get_transforms(train=False))
    
    # train_loader = DataLoader(train_dataset, batch_size=batch_size, 
    #                          shuffle=True, num_workers=4)
    # val_loader = DataLoader(val_dataset, batch_size=batch_size, 
    #                        shuffle=False, num_workers=4)
    
    # Initialize model, loss, and optimizer
    model = AccidentSeverityCNN(num_vehicle_classes=num_vehicle_classes,
                                num_injury_classes=num_injury_classes).to(device)
    
    # You can adjust weights based on which task is more important
    criterion = MultiTaskLoss(vehicle_weight=1.0, injury_weight=1.5)
    optimizer = optim.Adam(model.parameters(), lr=learning_rate)
    scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', 
                                                      factor=0.5, patience=5)
    
    # Training loop
    best_combined_acc = 0.0
    
    for epoch in range(num_epochs):
        # Uncomment when you have data loaders ready
        # train_loss, train_v_acc, train_i_acc, train_v_loss, train_i_loss = \
        #     train_model(model, train_loader, criterion, optimizer, device)
        
        # val_loss, val_v_acc, val_i_acc, val_v_loss, val_i_loss = \
        #     validate_model(model, val_loader, criterion, device)
        
        # scheduler.step(val_loss)
        
        # print(f'Epoch [{epoch+1}/{num_epochs}]')
        # print(f'Train - Total Loss: {train_loss:.4f} | Vehicle Acc: {train_v_acc:.2f}% | Injury Acc: {train_i_acc:.2f}%')
        # print(f'Val   - Total Loss: {val_loss:.4f} | Vehicle Acc: {val_v_acc:.2f}% | Injury Acc: {val_i_acc:.2f}%')
        # print(f'Vehicle Loss: Train={train_v_loss:.4f}, Val={val_v_loss:.4f}')
        # print(f'Injury Loss: Train={train_i_loss:.4f}, Val={val_i_loss:.4f}')
        # print('-' * 80)
        
        # Save best model based on combined accuracy
        # combined_acc = (val_v_acc + val_i_acc) / 2
        # if combined_acc > best_combined_acc:
        #     best_combined_acc = combined_acc
        #     torch.save({
        #         'epoch': epoch,
        #         'model_state_dict': model.state_dict(),
        #         'optimizer_state_dict': optimizer.state_dict(),
        #         'vehicle_acc': val_v_acc,
        #         'injury_acc': val_i_acc,
        #     }, 'best_accident_model.pth')
        #     print(f'Model saved! Vehicle Acc: {val_v_acc:.2f}%, Injury Acc: {val_i_acc:.2f}%')
        
        pass
    
    print(f"Multi-task model architecture created successfully!")
    print(f"Device: {device}")
    print(f"Total parameters: {sum(p.numel() for p in model.parameters()):,}")
    print(f"Vehicle damage classes: {num_vehicle_classes}")
    print(f"Human injury classes: {num_injury_classes}")

# Inference function
def predict_severity(model, image_path, device):
    """Predict both vehicle damage and human injury severity for a single image"""
    model.eval()
    transform = get_transforms(train=False)
    
    image = Image.open(image_path).convert('RGB')
    image = transform(image).unsqueeze(0).to(device)
    
    with torch.no_grad():
        vehicle_output, injury_output = model(image)
        
        vehicle_probs = torch.softmax(vehicle_output, dim=1)
        injury_probs = torch.softmax(injury_output, dim=1)
        
        vehicle_class = vehicle_output.argmax(1).item()
        injury_class = injury_output.argmax(1).item()
    
    vehicle_map = {0: 'None', 1: 'Minor', 2: 'Moderate', 3: 'Severe'}
    injury_map = {0: 'None', 1: 'Minor', 2: 'Moderate', 3: 'Severe', 4: 'Critical'}
    
    results = {
        'vehicle_damage': {
            'severity': vehicle_map[vehicle_class],
            'confidence': vehicle_probs[0][vehicle_class].item() * 100,
            'all_probabilities': {vehicle_map[i]: vehicle_probs[0][i].item() * 100 
                                 for i in range(len(vehicle_map))}
        },
        'human_injury': {
            'severity': injury_map[injury_class],
            'confidence': injury_probs[0][injury_class].item() * 100,
            'all_probabilities': {injury_map[i]: injury_probs[0][i].item() * 100 
                                 for i in range(len(injury_map))}
        }
    }
    
    return results

# Example usage of prediction
def analyze_accident(model, image_path, device):
    """
    Comprehensive accident analysis
    """
    results = predict_severity(model, image_path, device)
    
    print("=" * 60)
    print("ACCIDENT SEVERITY ANALYSIS")
    print("=" * 60)
    print(f"\nVEHICLE DAMAGE:")
    print(f"  Severity: {results['vehicle_damage']['severity']}")
    print(f"  Confidence: {results['vehicle_damage']['confidence']:.2f}%")
    print(f"  Probabilities:")
    for severity, prob in results['vehicle_damage']['all_probabilities'].items():
        print(f"    {severity}: {prob:.2f}%")
    
    print(f"\nHUMAN INJURIES:")
    print(f"  Severity: {results['human_injury']['severity']}")
    print(f"  Confidence: {results['human_injury']['confidence']:.2f}%")
    print(f"  Probabilities:")
    for severity, prob in results['human_injury']['all_probabilities'].items():
        print(f"    {severity}: {prob:.2f}%")
    print("=" * 60)
    
    return results

if __name__ == '__main__':
    main()