
import torch
import torch.nn as nn
from torch.nn.utils.rnn import (
    pack_padded_sequence,
    pad_packed_sequence
)


class BiGRUAttention(nn.Module):

    def __init__(self, input_dim=916, num_classes=250):
        super().__init__()

        self.gru = nn.GRU(
            input_size=input_dim,
            hidden_size=256,
            num_layers=2,
            batch_first=True,
            dropout=0.3,
            bidirectional=True
        )

        self.attention = nn.Sequential(
            nn.Linear(512, 128),
            nn.Tanh(),
            nn.Linear(128, 1)
        )

        self.classifier = nn.Sequential(
            nn.Dropout(0.4),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes)
        )

    def forward(self, x, lengths):

        steps = x.size(1)

        valid = (
            torch.arange(steps, device=x.device).unsqueeze(0)
            < lengths.to(x.device).unsqueeze(1)
        )

        packed = pack_padded_sequence(
            x,
            lengths.cpu(),
            batch_first=True,
            enforce_sorted=False
        )

        packed_output, _ = self.gru(packed)

        output, _ = pad_packed_sequence(
            packed_output,
            batch_first=True,
            total_length=steps
        )

        scores = self.attention(output).squeeze(-1)

        scores = scores.masked_fill(
            ~valid,
            torch.finfo(scores.dtype).min
        )

        weights = torch.softmax(scores, dim=1)

        context = torch.sum(
            output * weights.unsqueeze(-1),
            dim=1
        )

        return self.classifier(context)
